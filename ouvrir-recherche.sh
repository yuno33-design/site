#!/usr/bin/env bash
# Ouvre la recherche SVT dans votre navigateur par défaut.
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec xdg-open "$DIR/index.html" 2>/dev/null || sensible-browser "$DIR/index.html" 2>/dev/null || echo "Ouvrez manuellement : $DIR/index.html"
