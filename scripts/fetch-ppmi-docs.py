#!/usr/bin/env python3
"""Download all PPMI study documentation from ppmi-info.org:
- Research Documents & SOPs (including Other PPMI Program Protocols)
- Archive of Research Docs & SOPs (HTML + dynamic bootstrap-table JSON feeds:
  PPMI 1.0 2010-2020 protocols/amendments/SOAs/CRFs/SOPAs, archived use agreements,
  and archived sub-study protocols & manuals)
- Sub-Studies Protocols & CRFs
- Path to Prevention (P2P) Platform Trial documents

Saves files into sources/ppmi-info/{current,sub-studies,p2p,archive}/ and writes
sources/ppmi-info/manifest.json with full provenance and SHA-256 checksums.
"""

from __future__ import annotations

import concurrent.futures
import hashlib
import html as html_mod
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE_URL = "https://www.ppmi-info.org"
PAGES = [
    ("current", "https://www.ppmi-info.org/study-design/research-documents-and-sops"),
    ("sub-studies", "https://www.ppmi-info.org/study-design/sub-studies"),
    ("p2p", "https://www.ppmi-info.org/study-design/path-to-prevention-platform-trial"),
    ("archive", "https://www.ppmi-info.org/study-design/archive-of-research-docs-and-sops.html"),
]
DOC_EXTENSIONS = (".pdf", ".doc", ".docx", ".xls", ".xlsx", ".zip", ".csv")
USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_ROOT = REPO_ROOT / "sources" / "ppmi-info"


def fetch_text(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def normalize_url(href: str, page_url: str) -> str:
    href = html_mod.unescape(href).strip()
    full = urllib.parse.urljoin(page_url, href)
    parts = urllib.parse.urlsplit(full)
    clean_path = re.sub(r"/{2,}", "/", parts.path)
    decoded_path = urllib.parse.unquote(clean_path)
    encoded_path = urllib.parse.quote(decoded_path, safe="/:@!$&'()*+,;=-._~")
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, encoded_path, parts.query, ""))


def is_doc_url(full_url: str) -> bool:
    low_path = urllib.parse.urlsplit(full_url).path.lower()
    if low_path.endswith(".json") or "/tables-data/" in low_path or "/js-custom/" in low_path:
        return False
    return any(low_path.endswith(ext) for ext in DOC_EXTENSIONS) or "/sites/default/files/docs/" in low_path


def extract_doc_links_and_tables(page_html: str, page_kind: str, page_url: str) -> tuple[list[dict], list[tuple[str, str]]]:
    token_re = re.compile(
        r"<(?P<htag>h[1-4])\b[^>]*>(?P<htext>.*?)</(?P=htag)>"
        r"|<table\b[^>]*data-url=[\"'](?P<dataurl>[^\"']+)[\"'][^>]*>"
        r"|<a\b[^>]*href=[\"'](?P<href>[^\"']+)[\"'][^>]*>(?P<atext>.*?)</a>",
        re.S | re.I,
    )
    current_heading = ""
    results = []
    json_tables = []

    for m in token_re.finditer(page_html):
        if m.group("htag"):
            htext = re.sub(r"<[^>]+>", " ", m.group("htext"))
            htext = html_mod.unescape(re.sub(r"\s+", " ", htext)).strip()
            if htext:
                current_heading = htext
            continue

        if m.group("dataurl"):
            table_url = normalize_url(m.group("dataurl"), page_url)
            json_tables.append((current_heading, table_url))
            continue

        href = m.group("href")
        if not href or href.startswith(("#", "mailto:", "javascript:")):
            continue
        full_url = normalize_url(href, page_url)
        if not is_doc_url(full_url):
            continue

        atext = re.sub(r"<[^>]+>", " ", m.group("atext"))
        atext = html_mod.unescape(re.sub(r"\s+", " ", atext)).strip()
        filename = os.path.basename(urllib.parse.unquote(urllib.parse.urlsplit(full_url).path))
        results.append(
            {
                "url": full_url,
                "raw_href": html_mod.unescape(href).strip(),
                "label": atext,
                "section": current_heading,
                "page": page_kind,
                "filename": filename,
                "date": None,
            }
        )
    return results, json_tables


def extract_from_json_table(rows: list[dict], section: str, page_kind: str, table_url: str) -> list[dict]:
    """Extract all document URLs from bootstrap-table JSON rows."""
    results = []
    url_label_pairs = [
        ("url", "document"),
        ("protocolUrl", "protocol"),
        ("soaUrl", "soa"),
        ("csrUrl", "csr"),
        ("summaryUrl", "summary"),
    ]
    for row in rows:
        if not isinstance(row, dict):
            continue
        row_date = str(row.get("date") or "").strip() or None
        handled_keys = set()
        for url_key, label_key in url_label_pairs:
            href = row.get(url_key)
            if not href or not isinstance(href, str) or not href.strip():
                continue
            handled_keys.add(url_key)
            full_url = normalize_url(href, table_url)
            if not is_doc_url(full_url):
                continue
            label = str(row.get(label_key) or "").strip()
            if row.get("protocol") and label_key != "protocol":
                label = f"{row['protocol']} - {label}" if label else str(row["protocol"])
            filename = os.path.basename(urllib.parse.unquote(urllib.parse.urlsplit(full_url).path))
            results.append(
                {
                    "url": full_url,
                    "raw_href": href.strip(),
                    "label": label,
                    "section": section,
                    "page": page_kind,
                    "filename": filename,
                    "date": row_date,
                }
            )
        # Catch any other unexpected *url* keys
        for k, v in row.items():
            if k in handled_keys or not isinstance(v, str):
                continue
            if "url" in k.lower() and v.strip():
                full_url = normalize_url(v, table_url)
                if is_doc_url(full_url):
                    filename = os.path.basename(urllib.parse.unquote(urllib.parse.urlsplit(full_url).path))
                    results.append(
                        {
                            "url": full_url,
                            "raw_href": v.strip(),
                            "label": str(row.get("document") or row.get("protocol") or k),
                            "section": section,
                            "page": page_kind,
                            "filename": filename,
                            "date": row_date,
                        }
                    )
    return results


def sanitize_filename(name: str) -> str:
    name = name.strip().replace("/", "_")
    return name or "unnamed_document"


def download_one(item: dict, dest_dir: Path, skip_existing: bool = True) -> dict:
    dest_dir.mkdir(parents=True, exist_ok=True)
    fname = sanitize_filename(item["filename"])
    dest_path = dest_dir / fname
    rel_path = str(dest_path.relative_to(REPO_ROOT))

    if skip_existing and dest_path.exists() and dest_path.stat().st_size > 0:
        data = dest_path.read_bytes()
        item["local_path"] = rel_path
        item["status"] = "cached"
        item["bytes"] = len(data)
        item["sha256"] = hashlib.sha256(data).hexdigest()
        return item

    urls_to_try = [item["url"]]
    raw_fallback = urllib.parse.urljoin(BASE_URL, item["raw_href"].replace(" ", "%20"))
    if raw_fallback not in urls_to_try:
        urls_to_try.append(raw_fallback)
    if "/docs/archives/" in item["url"]:
        no_archive_fallback = item["url"].replace("/docs/archives/", "/docs/")
        if no_archive_fallback not in urls_to_try:
            urls_to_try.append(no_archive_fallback)
    elif "/docs/" in item["url"]:
        archive_fallback = item["url"].replace("/docs/", "/docs/archives/")
        if archive_fallback not in urls_to_try:
            urls_to_try.append(archive_fallback)

    last_err = None
    for attempt in range(3):
        for url in urls_to_try:
            try:
                req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
                with urllib.request.urlopen(req, timeout=60) as resp:
                    status_code = getattr(resp, "status", 200)
                    content_type = resp.headers.get("Content-Type", "")
                    data = resp.read()
                    if "text/html" in content_type.lower() and not fname.lower().endswith(".html"):
                        last_err = f"Unexpected HTML response (HTTP {status_code})"
                        continue
                    dest_path.write_bytes(data)
                    item["local_path"] = rel_path
                    item["status"] = f"ok ({status_code})"
                    item["content_type"] = content_type
                    item["bytes"] = len(data)
                    item["sha256"] = hashlib.sha256(data).hexdigest()
                    item["resolved_url"] = url
                    return item
            except urllib.error.HTTPError as e:
                last_err = f"HTTP {e.code}: {e.reason}"
            except Exception as e:
                last_err = str(e)
        time.sleep(1.0 * (attempt + 1))

    item["local_path"] = None
    item["status"] = f"error: {last_err}"
    item["bytes"] = 0
    item["sha256"] = None
    return item


def main() -> int:
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    tables_dir = OUT_ROOT / "tables-data"
    tables_dir.mkdir(parents=True, exist_ok=True)
    all_entries: dict[str, dict] = {}
    discovered_tables: list[dict] = []

    def add_entry(entry: dict) -> None:
        u = entry["url"]
        if u not in all_entries:
            all_entries[u] = {
                "url": u,
                "raw_href": entry["raw_href"],
                "filename": entry["filename"],
                "primary_page": entry["page"],
                "pages": [entry["page"]],
                "labels": [entry["label"]] if entry["label"] else [],
                "sections": [entry["section"]] if entry["section"] else [],
                "dates": [entry["date"]] if entry.get("date") else [],
            }
        else:
            rec = all_entries[u]
            if entry["page"] not in rec["pages"]:
                rec["pages"].append(entry["page"])
            if entry["label"] and entry["label"] not in rec["labels"]:
                rec["labels"].append(entry["label"])
            if entry["section"] and entry["section"] not in rec["sections"]:
                rec["sections"].append(entry["section"])
            if entry.get("date") and entry["date"] not in rec["dates"]:
                rec["dates"].append(entry["date"])

    for page_kind, page_url in PAGES:
        print(f"Fetching index page [{page_kind}]: {page_url}", flush=True)
        page_html = fetch_text(page_url)
        (OUT_ROOT / f"{page_kind}-page.html").write_text(page_html, encoding="utf-8")
        links, json_tables = extract_doc_links_and_tables(page_html, page_kind, page_url)
        print(f"  Found {len(links)} HTML document links and {len(json_tables)} JSON tables", flush=True)
        for entry in links:
            add_entry(entry)

        for section, table_url in json_tables:
            tname = os.path.basename(urllib.parse.urlsplit(table_url).path)
            print(f"  Fetching JSON table [{section}]: {table_url}", flush=True)
            raw_json = fetch_text(table_url)
            (tables_dir / tname).write_text(raw_json, encoding="utf-8")
            rows = json.loads(raw_json)
            t_links = extract_from_json_table(rows, section, page_kind, table_url)
            print(f"    Extracted {len(t_links)} document links from {tname}", flush=True)
            discovered_tables.append({"page": page_kind, "section": section, "url": table_url, "rows": len(rows), "links": len(t_links)})
            for entry in t_links:
                add_entry(entry)

    seen_names: dict[tuple[str, str], int] = {}
    items = list(all_entries.values())
    for item in items:
        folder = item["primary_page"]
        key = (folder, item["filename"].lower())
        if key in seen_names:
            seen_names[key] += 1
            stem, ext = os.path.splitext(item["filename"])
            item["filename"] = f"{stem}_{seen_names[key]}{ext}"
        else:
            seen_names[key] = 1

    print(f"\nDownloading {len(items)} unique documents...", flush=True)
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        futs = {
            ex.submit(download_one, item, OUT_ROOT / item["primary_page"]): item
            for item in items
        }
        done_count = 0
        for fut in concurrent.futures.as_completed(futs):
            res = fut.result()
            results.append(res)
            done_count += 1
            status = res["status"]
            size_kb = res["bytes"] / 1024
            if not status.startswith("cached"):
                print(f"  [{done_count}/{len(items)}] {res['primary_page']}/{res['filename']} -> {status} ({size_kb:.1f} KB)", flush=True)

    results.sort(key=lambda r: (r["primary_page"], r["filename"].lower()))
    ok = [r for r in results if r["status"].startswith(("ok", "cached"))]
    failed = [r for r in results if not r["status"].startswith(("ok", "cached"))]
    total_bytes = sum(r["bytes"] for r in ok)

    manifest = {
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "sources": [{"kind": k, "url": u} for k, u in PAGES],
        "json_tables": discovered_tables,
        "summary": {
            "total_unique_documents": len(results),
            "downloaded_ok": len(ok),
            "failed": len(failed),
            "total_bytes": total_bytes,
            "total_mb": round(total_bytes / (1024 * 1024), 2),
        },
        "documents": results,
    }
    manifest_path = OUT_ROOT / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"\nDone! {len(ok)}/{len(results)} succeeded ({manifest['summary']['total_mb']} MB total).")
    if failed:
        print(f"Failed ({len(failed)}):")
        for f in failed:
            print(f"  - {f['url']} ({f['status']})")
    print(f"Manifest written to {manifest_path}")
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())
