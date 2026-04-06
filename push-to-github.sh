#!/bin/bash
# Пуш в https://github.com/QLord-ops/agent-office.git

set -e
cd "$(dirname "$0")"

echo "=== 1. Инициализация Git ==="
git init

echo "=== 2. Добавление файлов ==="
git add .

echo "=== 3. Первый коммит ==="
git commit -m "Initial commit: Aionex AI Office - multi-agent workflow" || true

echo "=== 4. Ветка main ==="
git branch -M main

echo "=== 5. Remote origin ==="
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/QLord-ops/agent-office.git

echo "=== 6. Push ==="
git push -u origin main

echo ""
echo "Готово! Код запушен в https://github.com/QLord-ops/agent-office"
