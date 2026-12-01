#!/usr/bin/env sh
set -eu
launcher=$0
while [ -L "$launcher" ]; do
    target=$(readlink "$launcher")
    case "$target" in
        /*) launcher=$target ;;
        *) launcher=$(dirname "$launcher")/$target ;;
    esac
done
root=$(CDPATH= cd -- "$(dirname "$launcher")/.." && pwd -P)
exec bun --no-install "$root/runtime/coop.mjs" "$@"
