#!/bin/sh
# Run after replacing study artwork. ImageMagick supplies identify and convert.
set -eu
cd "$(dirname "$0")/../public"
mkdir -p thumbnails
for f in studies/*.webp media/terrain.webp media/scent.webp media/web.webp media/coffee.webp media/audio.webp; do
  case "$f" in studies/fieldwork0.webp|studies/sotto3.webp|studies/brava2.webp) continue;; esac
  for width in 400 640; do
    convert "$f" -resize "${width}x" -strip -quality 79 "thumbnails/$width-${f##*/}"
  done
done
identify -format '%f %w %h\n' thumbnails/400-* > ../source/dimensions.txt
