#!/bin/sh
# Run from the repository root. Stop on failed commands or unset variables.
set -eu

# CSDK contains the Windows compiler. Source 2 Viewer handles VPK archives.
# Pass the game's citadel folder as the first argument for a custom Steam library.
: "${CSDK:?Set CSDK to your Reduced_CSDK_13 directory}"
viewer=${VIEWER:-Source2Viewer-CLI}
citadel=${1:-"$HOME/.local/share/Steam/steamapps/common/Deadlock/game/citadel"}

# The compiler reads from content/ and writes to the matching path under game/.
# The process ID ($$) gives each build its own pair of temporary directories.
addon="citadel_addons/skillcheck_$$"
src="$CSDK/content/$addon"
out="$CSDK/game/$addon"

# Clean up the temporary files even if compilation fails.
mkdir "$src" "$out"
trap 'rm -rf "$src" "$out"' EXIT

# 1. Use the small hints layout as our entry point. This leaves hud.xml and
# base_hud.xml available for other mods. Only edit the temporary copy.
"$viewer" -i "$citadel/pak01_dir.vpk" \
    -f panorama/layout/hud_hints.vxml_c \
    --vpk_decompile \
    -o "$src"

hints="$src/panorama/layout/hud_hints.xml"
if ! grep -q '<root>' "$hints" || grep -q '<scripts>' "$hints"; then
    echo "Unexpected hints layout. Check the script insertion point." >&2
    exit 1
fi

# 2. Append a loader after the opening root tag. The loader mounts our
# independent layout in the alive HUD, outside the hint's visibility rules.
sed -i '
    /<root>/a\
    <scripts>\
        <include src="s2r://panorama/scripts/skillcheck_loader.vjs" />\
    </scripts>
' "$hints"
cp -r panorama/. "$src/panorama/"

# 3. Compile the five inputs (-i). Wine exposes Linux paths through drive Z.
# -empty skips GPU initialization, -nop4 disables Perforce, -f forces a rebuild.
"${WINE:-wine}" "$CSDK/game/bin/win64/resourcecompiler.exe" -empty -nop4 -f \
    -i "Z:$src/panorama/styles/skillcheck.css" \
    -i "Z:$src/panorama/scripts/skillcheck.js" \
    -i "Z:$src/panorama/scripts/skillcheck_loader.js" \
    -i "Z:$src/panorama/layout/skillcheck.xml" \
    -i "Z:$hints"

# 4. Check every output before packing. Building never replaces an installed mod.
test -s "$out/panorama/layout/hud_hints.vxml_c"
test -s "$out/panorama/layout/skillcheck.vxml_c"
test -s "$out/panorama/styles/skillcheck.vcss_c"
test -s "$out/panorama/scripts/skillcheck.vjs_c"
test -s "$out/panorama/scripts/skillcheck_loader.vjs_c"

"$viewer" -i "$out" --vpk_create dbd-skillcheck_dir.vpk
