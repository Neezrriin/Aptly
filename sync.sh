#!/usr/bin/env bash
set -e

COUNT="${1:-5}"
MSG="${2:-Auto-sync ${COUNT} sale listings and rebuild DB}"

if ! git pull origin main --no-rebase --no-edit; then
  echo "Conflict detected during pull. Rebuilding SQLite DB and completing merge..."
  python3 build_db.py
  git add aptly.sqlite3
  git commit --no-edit
fi

python3 auto_sync.py "$COUNT"
python3 build_db.py

git add .
if ! git diff --staged --quiet; then
  git commit -m "$MSG"
fi

if ! git push origin main; then
  git pull origin main --no-rebase --no-edit || {
    python3 build_db.py
    git add aptly.sqlite3
    git commit --no-edit
  }
  git push origin main
fi

echo "Done! Synced ${COUNT} listings with origin/main."
