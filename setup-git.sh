#!/bin/bash
# Создание Git-репозитория и подготовка к пушу
# Перед запуском: создайте пустой репозиторий "agent-office" на GitHub,
# затем замените YOUR_USERNAME на ваш GitHub username

cd "$(dirname "$0")"

echo "=== 1. Инициализация Git ==="
git init

echo "=== 2. Добавление файлов ==="
git add .
git status

echo "=== 3. Первый коммит ==="
git commit -m "Initial commit: Aionex AI Office - multi-agent workflow"

echo "=== 4. Переименование ветки в main ==="
git branch -M main

echo ""
echo "=== Готово! ==="
echo "Теперь создайте репозиторий 'agent-office' на https://github.com/new"
echo "Затем выполните:"
echo ""
echo "  git remote add origin https://github.com/YOUR_USERNAME/agent-office.git"
echo "  git push -u origin main"
echo ""
