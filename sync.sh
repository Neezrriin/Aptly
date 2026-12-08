#!/usr/bin/env bash
set -e

MSG="${1:-Auto-sync sale listings and rebuild DB}"

if ! git pull origin main --no-rebase --no-edit; then
  echo "Conflict detected during pull. Rebuilding SQLite DB and completing merge..."
  python3 build_db.py
  git add aptly.sqlite3
  git commit --no-edit
fi

python3 auto_sync.py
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

echo "Done! Everything is synced with origin/main."
