#!/usr/bin/env bash
set -euo pipefail
# A disposable runner, empty environment, read-only source/runtime, no network,
# 32 MiB scratch, 16 GiB virtual-address ceiling, 128 MiB JS heap, 64 processes,
# 1 MiB per output file, 30 CPU seconds and 90 seconds wall time.
repo_dir="$PWD"
node_dir="$(dirname "$(command -v node)")"
input_dir="$(mktemp -d)"
cp -r "$repo_dir/dist" "$repo_dir/test" "$repo_dir/package.json" "$input_dir/"
chmod -R a+rX "$input_dir"
chmod 755 "$input_dir"
repo_dir="$input_dir"
scratch_dir="$(mktemp -d)"
chmod 755 "$scratch_dir"
trap 'sudo umount "$scratch_dir"; rmdir "$scratch_dir"; rm -rf "$input_dir"' EXIT
sudo mount -t tmpfs -o size=32m,mode=1777,nosuid,nodev tmpfs "$scratch_dir"
sudo timeout --kill-after=5s 90s prlimit --as=17179869184 --cpu=30 --nproc=64 --fsize=1048576 -- \
  bwrap --unshare-all --die-with-parent --new-session \
  --ro-bind /usr /usr --ro-bind /lib /lib --ro-bind /lib64 /lib64 \
  --symlink usr/bin /bin --symlink usr/sbin /sbin \
  --ro-bind "$node_dir" /runtime --ro-bind "$repo_dir/dist" /app/dist \
  --ro-bind "$repo_dir/test" /app/test --ro-bind "$repo_dir/package.json" /app/package.json \
  --bind "$scratch_dir" /tmp --proc /proc --dev /dev --chdir /app \
  --uid 65534 --gid 65534 --cap-drop ALL --clearenv \
  --setenv PATH /runtime:/usr/bin:/bin --setenv HOME /tmp --setenv TMPDIR /tmp \
  --setenv NODE_OPTIONS --max-old-space-size=128 --setenv npm_config_offline true \
  /bin/sh -ec 'node --check dist/app.js; node --check dist/model.js; node --check dist/media.js; node --test'
