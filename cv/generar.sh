#!/usr/bin/env sh
# Convierte cv/cv.html en estatico/cv.pdf. Necesita Chromium o Chrome.
cd "$(dirname "$0")" || exit 1
for navegador in chromium google-chrome-stable google-chrome; do
  command -v "$navegador" >/dev/null 2>&1 &&
    exec "$navegador" --headless --no-pdf-header-footer --print-to-pdf=../estatico/cv.pdf "file://$PWD/cv.html"
done
echo "No encuentro Chromium ni Chrome" >&2
exit 1
