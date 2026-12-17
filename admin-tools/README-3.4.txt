ФК «РАЗРЫВАТЕЛИ»  /  3.4                                      13 декабря 2026
КАРТА ПРЕЗИДЕНТА И СИМУЛЯТОР «ПРЕЗИДЕНТ КЛУБА»

УСТАНОВКА С 3.0, 3.1, 3.2, 3.3 ИЛИ 3.3.1  •  WINDOWS POWERSHELL

Нужен только razryvateli-release-3.4.zip. В него уже входят предыдущие
обновления. Это пакет для существующего проекта fc-razryvateli-v2 с рабочей
базой CLUB_DB и ранее настроенными секретами. Новую базу создавать не нужно.

Скачай ZIP в «Загрузки» и оставь его нераспакованным. Закрой запущенный
локальный сервер сайта, приостанови правки в редакции до конца обновления.
Если менял исходники самостоятельно, сравни их с файлами архива до замены.
Ниже приведён прежний путь к папке с wrangler.jsonc. Если ты переместил
проект, исправь путь в обоих блоках. Проверь, что у ZIP нет суффикса (1).

1. Открой PowerShell и выполни команды для проверки входа

Set-Location "$HOME\Downloads\razryvateli-v2-test\razryvateli-v2-test"
node --version
npx.cmd wrangler whoami

Проверки рассчитаны на Node.js 24 со встроенным node:sqlite. Если Wrangler
не авторизован, выполни следующие две команды и войди в аккаунт клуба

npx.cmd wrangler login
npx.cmd wrangler whoami

2. Убедись, что выбран аккаунт с действующим Worker fc-razryvateli-v2.
Скопируй блок целиком, от & { до последней }. В конце он опубликует сайт.
Если Wrangler запросит подтверждение, сверь название базы и Worker.
При ошибке остановись и сохрани текст ошибки без ключей и секретов.

& {
    $ErrorActionPreference = 'Stop'
    $site = "$HOME\Downloads\razryvateli-v2-test\razryvateli-v2-test"
    $zip = "$HOME\Downloads\razryvateli-release-3.4.zip"
    $backup = Join-Path $HOME ("Razryvateli-backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))

    Set-Location -LiteralPath $site
    if (!(Test-Path -LiteralPath $zip -PathType Leaf)) { throw "Не найден архив $zip" }
    if (!(Test-Path -LiteralPath '.\wrangler.jsonc' -PathType Leaf)) { throw 'Проверь папку проекта' }

    node -e "require('node:sqlite') && process.exit(Number(parseInt(process.versions.node) < 24))"
    if ($LASTEXITCODE -ne 0) { throw 'Установи Node.js 24' }
    node admin-tools/check-release-config.cjs --routes
    if ($LASTEXITCODE -ne 0) { throw 'Проверь привязку CLUB_DB и маршруты' }

    New-Item -ItemType Directory -Path $backup | Out-Null
    Write-Host "Резервная копия в $backup"
    $items = @('app','components','data','public','worker','admin-tools','package.json','package-lock.json','wrangler.jsonc','next.config.ts','tsconfig.json','postcss.config.mjs')
    Copy-Item -LiteralPath $items -Destination $backup -Recurse -Force

    npx.cmd wrangler deployments list --config wrangler.jsonc --name fc-razryvateli-v2 | Out-File -FilePath "$backup\versions.txt" -Encoding utf8
    if ($LASTEXITCODE -ne 0) { throw 'Не удалось сохранить список версий Worker' }
    npx.cmd wrangler d1 export fc-razryvateli-v2-content --config wrangler.jsonc --remote --output "$backup\database.sql"
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка резервного копирования D1' }
    if ((Get-Item -LiteralPath "$backup\database.sql").Length -lt 1) { throw 'Пустая копия базы' }

    Expand-Archive -LiteralPath $zip -DestinationPath $site -Force
    node admin-tools/check-release-config.cjs --routes
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка настроек Worker' }
    node admin-tools/verify-33.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка локальных проверок' }
    node admin-tools/build-33.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка сборки сайта' }

    npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.3.sql
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка миграции лиги 3.3' }
    npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.3.1.sql
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка миграции профилей 3.3.1' }

    npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.4.sql
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка миграции президентской карты 3.4' }

    npx.cmd wrangler deploy --config wrangler.jsonc --name fc-razryvateli-v2
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка публикации Worker' }

    npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.3.1.sql
    if ($LASTEXITCODE -ne 0) { throw 'Сайт опубликован. Повтори последнюю команду d1 execute для карт, выданных во время обновления' }

    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/fans/president/'
    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/fans/league/'
    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/admin/staff/'
    Write-Host "Обновление 3.4 опубликовано. Сохрани резервную копию из $backup"
}

3. Карта президента

В одном и том же браузере на одном домене войди в /fans/league/ по ключу
своей карты болельщика и в /admin/staff/ как президент. Если карты ещё нет,
сначала получи её в лиге. Ключи у двух кабинетов разные, никому их не отправляй.

В клубном офисе выбери «Лига / Болельщики». В блоке «Карта президента»
сверь свой ник и номер карты. Если вход в лигу выполнен позже, нажми
«Обновить список». Нажми «Привязать мою карту» и подтверди привязку.
Вернись в лигу и нажми кнопку обновления рядом со вкладкой «Награды».

У президента тёмно-синяя карта с золочёной рамкой, тремя звёздами и короной.
В рейтинге знак виден при включённом участии и наличии рассчитанного прогноза.
Если профиль закрыт, он останется закрытым. Знак не даёт прав в клубном
офисе и не влияет на начисление очков. Администратор не может выдать знак
президента, снять его или заблокировать президентскую карту.

На весь клуб доступен один знак президента. Он заменяет имеющийся знак
игрока, сотрудника или активную заявку. Смена ника и удаление профиля
снимают знак. Для переноса на другую карту в том же разделе офиса нажми
«Снять знак президента», войди в лигу с нужной картой и повтори привязку.

4. Сыграй сезон

Фан-зона → Президент клуба → Начать игру. Игра доступна всем посетителям
без регистрации. Для отдельной офлайн-версии открой razryvateli-president-3.4.html
в браузере. Сам файл HTML не нужно загружать в проект.

• На старте у клуба 800 тысяч игровых рублей. Выбери тренера, затем можешь
  купить до четырёх усилений на рынке. Контракты оплачиваются сразу.
• В течение семи туров прими семь решений, подбери тактику под соперников.
  За каждым выбором указано, как он повлияет на ресурсы или характеристики.
  Ход матча можно посмотреть или пропустить кнопкой «К результату».
• За победу начисляется 3 очка, за ничью 1. Вкладка «Таблица» содержит
  все результаты, а во вкладке «Бюджет» видны доходы и расходы.
• Итог сезона можно скопировать. Прогресс и лучший результат остаются в
  браузере, если доступно локальное хранилище. Отдельный файл и сайт не
  обмениваются сохранениями. Для сброса используй «Управление сезоном».
• Турнир, тренеры, новички, решения и суммы вымышлены. Игра не связана
  с реальным управлением клубом и не выдаёт президентский знак.

5. Проверка и восстановление

Если твой поддомен отличается, используй адрес из вывода Wrangler с нужным
путём. Обнови страницу сочетанием Ctrl+F5, если осталась старая версия.
Убедись, что открываются главная, симулятор, лига прогнозов и клубный офис.
Сверь сохранённые результаты по прежнему ключу карты. Не создавай новую D1.

Копия исходников, история версий Worker и экспорт D1 сохраняются в новой
папке Razryvateli-backup-… в твоём профиле Windows. Держи её в закрытом месте.
Не отправляй содержимое database.sql в чат и не загружай его в репозиторий.
Архив не заменяет корневые package.json, package-lock.json, wrangler.jsonc
и worker/seed.mjs. Не импортируй seed повторно. Нужен прежний ADMIN_TOKEN
длиной от 32 символов. Новые секреты не нужны. Старый адрес сайта не меняется.

Скрипт verify-33.mjs запускает 16 наборов проверок. build-33.cjs загружает
зависимости через npm во временный каталог, выполняет npm audit и Next.js
build. Прежняя сборка остаётся в out.before-33-… при наличии out. Корневой
набор зависимостей остаётся прежним. Все три миграции можно применять повторно.
На 3.3.1 нужна только новая схема 3.4. Первые две можно повторить.
Второй запуск schema-3.3.1.sql после публикации
добавляет пропущенные профили карт, созданных на старой версии во время
обновления. Существующие профили сохраняются.

Если потребуется откат, в Cloudflare открой Worker fc-razryvateli-v2 →
Deployments и верни прежнюю версию из versions.txt. Данные D1 откат Worker
не восстанавливает. В версиях до 3.4 президентский знак не отображается.
До версии 3.3.1 блокировки не действуют.
Для проекта 2.9.1–2.9.5 сначала выполни подготовку по README-3.0.txt.

Проверки выполнялись на локальной копии, в Chromium и эмуляторе D1.
Для тестов использовался Node.js 24. Предупреждение MODULE_TYPELESS_PACKAGE_JSON
при проверке game.ts само по себе не означает сбой. Дождись итога всех 16 тестов.
В Windows PowerShell и на действующей базе клуба команды не запускались.
