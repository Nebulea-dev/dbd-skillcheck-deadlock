# dbd-skillcheck-deadlock

On Linux, use Wine, [Reduced CSDK 13](https://deadlockmodding.pages.dev/modding-tools/csdk-13) and [Source 2 Viewer CLI](https://github.com/ValveResourceFormat/ValveResourceFormat/releases). Run from the repo root.

```sh
export CSDK="/absolute/path/to/Reduced_CSDK_13"
export VIEWER="/absolute/path/to/Source2Viewer-CLI"
./build.sh "$HOME/.local/share/Steam/steamapps/common/Deadlock/game/citadel"
```

The build reads the installed HUD and writes `dbd-skillcheck_dir.vpk` in the repo root.
