# The lokf toolkit, pinned to a specific release for reproducible builds.
# The bundle declares a domain schema (pyproject.toml -> schema/ppmi.yaml),
# and reading it needs LinkML (`build` extra); `validate --shacl` needs `shacl`.
lokf_version := "0.12.0"
lokf := "lokf[build,shacl]==" + lokf_version

# List recipes
default:
    @just --list

# Install the site's dependencies (once; commit package-lock.json)
setup:
    npm install

# Live-preview the site (concept pages, /search and the /graph explorer)
dev:
    npm run dev

# Build the static site (output: dist/)
site:
    npm run build

# Validate the bundle against LOKF + schema/ppmi.yaml: schema, relation targets, duplicate ids, SHACL
validate:
    uvx --from '{{lokf}}' lokf validate knowledge --check-refs --check-ids --shacl

# What CI runs: validate the bundle, then build the site
check: validate site

# Check live external primary-source URLs on demand (local authoring tool)
check-links:
    node scripts/check-external-links.mjs

# Offline check that all concepts have structured sources and current verified[] timestamps
check-verified:
    node scripts/check-verification-freshness.mjs --all

# Refresh schema/lokf.yaml from the pinned toolkit (run after changing the pin above)
sync-schema:
    uvx --from '{{lokf}}' python -c "from importlib.resources import files; import shutil; shutil.copyfile(str(files('lokf') / 'data' / 'lokf.yaml'), 'schema/lokf.yaml')"

# Interactive SPARQL endpoint + graph explorer over the bundle
serve:
    uvx --from '{{lokf}}' lokf serve knowledge

# Project the bundle to RDF (Turtle) on stdout
rdf:
    uvx --from '{{lokf}}' lokf convert knowledge --format ttl

# Project the bundle to linked tables (CSV under build/tables)
tables:
    uvx --from 'lokf[build,tables]=={{lokf_version}}' lokf tables knowledge --format csv --output build/tables
