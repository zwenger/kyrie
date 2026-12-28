#!/bin/sh
# Tests, builds and publishes dist/ to the gh-pages branch, which GitHub Pages serves.
# The page is built here because GitHub's runners do not have Blood.
set -eu
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Commit your changes first" >&2; exit 1; }
npm run test:engine
npm run build
npm run test:e2e
source=$(git rev-parse --short HEAD)
index=$(mktemp -d)
trap 'rm -rf "$index"' EXIT
touch dist/.nojekyll
export GIT_INDEX_FILE="$index/index"
git --work-tree=dist add --all --force .
tree=$(git write-tree)
commit=$(git commit-tree "$tree" -m "deploy: $source")
git push --force origin "$commit:refs/heads/gh-pages"
