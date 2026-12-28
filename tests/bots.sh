#!/bin/sh
# Tres tandas del robot a la vez: tests/bots.sh <carpeta>
cd "$(dirname "$0")/.."; o=${1:-/tmp}
timeout 58 node tests/bot.js 1 10 > "$o/a.txt" 2>&1 &
timeout 58 node tests/bot.js 4 8 candelabro,peto,dedal,iglesia > "$o/b.txt" 2>&1 &
timeout 58 node tests/bot.js 7 8 guadana,cera,amuleto,pascual > "$o/c.txt" 2>&1 &
wait; cat "$o/a.txt" "$o/b.txt" "$o/c.txt"
