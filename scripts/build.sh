#!/usr/bin/env bash
#
# Build the system archive from the files currently on disk.
#
# Usage:
#   ./scripts/build.sh                              # ./vaesen.system
#   ./scripts/build.sh /tmp/builds/vaesen.system
#
# The output path is taken verbatim from the first argument; relative paths
# resolve against the directory you ran the script from, not the repo root.
# Without one, the archive is <id>.system in that directory (*.system is
# ignored, so a build inside the repo is never packed into the next one).
#
# The archive is made by `git archive` from a throwaway index of the working
# tree: uncommitted changes are included, .gitignore'd files (cache/, rules/,
# .DS_Store) are not, and the paths marked `export-ignore` in .gitattributes
# are left out. No commit is needed.

set -euo pipefail

cd "$(dirname "$0")/.."
REPO_DIR="$PWD"
cd - >/dev/null

SYSTEM_ID=$(jq -r '.id' "$REPO_DIR/system.json")
VERSION=$(jq -r '.version' "$REPO_DIR/system.json")

OUTPUT="${1:-${SYSTEM_ID}.system}"

if [ "$OUTPUT" = "-h" ] || [ "$OUTPUT" = "--help" ]; then
  echo "usage: $0 [output-file]" >&2
  exit 1
fi

# Resolve the output against the caller's directory before moving to the repo.
case "$OUTPUT" in
  /*) ;;
   *) OUTPUT="$PWD/$OUTPUT" ;;
esac

cd "$REPO_DIR"

# Stage the working tree into a temporary index, leaving the real one alone.
export GIT_INDEX_FILE
GIT_INDEX_FILE=$(mktemp)
trap 'rm -f "$GIT_INDEX_FILE"' EXIT
rm -f "$GIT_INDEX_FILE"
# Sheets' node_modules/ are never packed, even if .gitignore stops covering them.
git add -A -- . ':(exclude,glob)sheets/*/node_modules/**'
TREE=$(git write-tree)

mkdir -p "$(dirname "$OUTPUT")"
rm -f "$OUTPUT"

git archive --format=zip --output "$OUTPUT" "$TREE"

echo "${SYSTEM_ID} ${VERSION}"
unzip -l "$OUTPUT" | tail -1
ls -lh "$OUTPUT" | awk '{print "  " $5, $NF}'
