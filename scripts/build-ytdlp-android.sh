#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/simple-is-ytdlp-android"
SOURCE_REF="4af1947c8c6d2c227e59c325454e85f1e78f0759"
REPOSITORY="https://github.com/ffmpegkit-maintained/yt-dlp-android.git"

PYTHON_BIN="${LOCAL_PYTHON:-$(command -v python3.13 || command -v python3 || true)}"
if [[ -z "$PYTHON_BIN" ]] || ! "$PYTHON_BIN" --version 2>&1 | grep -q 'Python 3\.13\.'; then
  echo "Python 3.13 is required to build the pinned yt-dlp Android AAR." >&2
  exit 1
fi
export LOCAL_PYTHON="$PYTHON_BIN"

rm -rf "$SOURCE_DIR"
git clone --filter=blob:none "$REPOSITORY" "$SOURCE_DIR"
git -C "$SOURCE_DIR" checkout --detach "$SOURCE_REF"

(
  cd "$SOURCE_DIR"
  bash ./gradlew --no-daemon --stacktrace :library:assembleRelease
)

AAR_PATH="$(find "$SOURCE_DIR/library/build/outputs/aar" -maxdepth 1 -type f -name '*release.aar' -print -quit)"
if [[ -z "$AAR_PATH" ]]; then
  echo "The yt-dlp Android build completed without producing a release AAR." >&2
  exit 1
fi

DEST_DIR="$ROOT_DIR/modules/simpleis-ytdlp/android/libs"
mkdir -p "$DEST_DIR"
install -m 0644 "$AAR_PATH" "$DEST_DIR/yt-dlp-android-release.aar"
printf 'Built and staged %s (%s bytes)\n' "$DEST_DIR/yt-dlp-android-release.aar" "$(stat -c '%s' "$DEST_DIR/yt-dlp-android-release.aar")"
