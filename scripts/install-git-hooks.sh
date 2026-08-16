#!/usr/bin/env sh
# Point this repo at tracked hooks under .githooks/ (absolute path).
repo_root="$(cd "$(dirname "$0")/.." && pwd)"
if ! git -C "$repo_root" rev-parse --git-dir >/dev/null 2>&1; then
  exit 0
fi
hooks_dir="${repo_root}/.githooks"
git -C "$repo_root" config core.hooksPath "$hooks_dir"

# Match the author line on the last known-good production deploy (eec5815) so
# Vercel Hobby Git integration can attribute commits the same way.
git -C "$repo_root" config user.email "jwmusicco@gmail.com"
git -C "$repo_root" config user.name "justinwaves"
