# Как загрузить Ritmo в Git-репозиторий

## Подготовка

1. Распакуйте ZIP и откройте папку `ritmo` (в ней должен находиться `package.json`).
2. Откройте в этой папке PowerShell или терминал VS Code.
3. Установите зависимости и проверьте сборку:

```powershell
npm install
npm test
npm run build
```

При установке создастся `package-lock.json`. Его следует добавить в Git вместе с исходниками. **Не добавляйте** `node_modules`, `dist`, личные JSON-бэкапы и файлы `.env`: они исключаются `.gitignore`.

## Новый репозиторий

Создайте **пустой** репозиторий в GitHub или GitVerse без автоматического README, чтобы избежать конфликтов.

```powershell
git init
git branch -M main
git add .
git commit -m "feat: initial Ritmo release"
git remote add origin https://АДРЕС-ВАШЕГО-РЕПОЗИТОРИЯ.git
git push -u origin main
```

В строке `git remote add origin` замените пример на **настоящий URL нового репозитория**, скопированный со страницы GitHub или GitVerse. При необходимости Git попросит авторизоваться.

Если проект уже находится под Git, не запускайте повторно `git init`; достаточно внести файлы, проверить `git status`, выполнить `git add .`, `git commit` и `git push` в текущую ветку.

## Обновление после изменений

```powershell
npm test
npm run build
git status
git add .
git commit -m "fix: improve Ritmo stability"
git push
```

После подключения Git в Netlify или Vercel последующие push могут запускать автоматическую публикацию. Проверяйте результат и статус сборки в панели хостинга.
