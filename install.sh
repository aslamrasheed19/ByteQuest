#!/bin/sh
# Register the current folder without copying the source or requiring root.
set -eu
root=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
apps="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
mkdir -p "$apps"
file="$apps/local.bytequest.Learn.desktop"
cat > "$file" <<EOF
[Desktop Entry]
Type=Application
Name=ByteQuest
Comment=Practice Python and C++ with Byte
Exec=/usr/bin/python3 "$root/bytequest.py"
Icon=$root/icon.svg
Terminal=false
Categories=Education;
Keywords=Programming;Python;C++;Coding;
StartupNotify=true
EOF
printf 'Registered ByteQuest at %s\n' "$file"
