#!/usr/bin/env sh
# Removes Cursor / Cursor Agent co-author trailers from a commit message file.
# Keeps GitHub + Vercel Hobby single-author semantics. Idempotent.
set -f
msg_file="${1:-}"
if [ -z "$msg_file" ] || [ ! -f "$msg_file" ]; then
  exit 0
fi
tmp="${msg_file}.strip-cursor.$$"
# Any Co-authored-by line that references Cursor's bot identity (email or GitHub noreply).
if grep -qiE '^Co-authored-by:.*(cursoragent|@cursor\.com|cursor[[:space:]]+agent)' "$msg_file" 2>/dev/null; then
  grep -viE '^Co-authored-by:.*(cursoragent|@cursor\.com|cursor[[:space:]]+agent)' "$msg_file" > "$tmp" && mv "$tmp" "$msg_file"
else
  rm -f "$tmp"
fi
exit 0
