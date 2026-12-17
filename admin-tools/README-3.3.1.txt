ФК «РАЗРЫВАТЕЛИ»  /  3.3.1                                    13 декабря 2026
НИКИ, КЛУБНЫЕ ЗНАКИ И БЛОКИРОВКИ

УСТАНОВКА С 3.0, 3.1, 3.2 ИЛИ 3.3  •  WINDOWS POWERSHELL

Нужен только razryvateli-release-3.3.1.zip. В него уже входят предыдущие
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
    $zip = "$HOME\Downloads\razryvateli-release-3.3.1.zip"
    $backup = Join-Path $HOME ("Razryvateli-backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))

    Set-Location -LiteralPath $site
    if (!(Test-Path -LiteralPath $zip -PathType Leaf)) { throw "Не найден архив $zip" }
    if (!(Test-Path -LiteralPath '.\wrangler.jsonc' -PathType Leaf)) { throw 'Проверь папку проекта' }

    node -e "require('node:sqlite')"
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

    npx.cmd wrangler deploy --config wrangler.jsonc --name fc-razryvateli-v2
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка публикации Worker' }

    npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.3.1.sql
    if ($LASTEXITCODE -ne 0) { throw 'Сайт опубликован. Повтори последнюю команду d1 execute для карт, выданных во время обновления' }

    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/fans/league/'
    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/admin/staff/'
    Write-Host "Обновление 3.3.1 опубликовано. Сохрани резервную копию из $backup"
}

3. После публикации

Открой лигу по адресу из вывода Wrangler с окончанием /fans/league/.
Если у тебя другой поддомен, замени адрес в двух строках Start-Process.
Войди с прежним ключом и проверь номер карты, прогнозы и очки. Новую карту
для этого заводить не нужно. Если сайт показал старую версию, нажми Ctrl+F5.
В /admin/staff/ войди под учётной записью президента или администратора.
На странице должна появиться ссылка «Лига / Болельщики».

КАК ПОЛЬЗОВАТЬСЯ

• Новый болельщик вводит ник при получении карты. Существующий меняет его
  в «Мой кабинет» → «Изменить ник». Длина от 3 до 20 знаков, минимум одна
  русская или латинская буква. Можно добавить цифры, пробелы, точку, дефис
  и подчёркивание. По краям должны быть буквы или цифры. При проверке занятости
  не учитываются регистр и разница между е и ё. Старые совпадающие имена
  остаются на своих картах. Сверяй их по номеру.

• В «Мой кабинет» → «Роль в клубе» игрок или сотрудник выбирает роль
  и нажимает «Подать заявку». В течение 24 часов нужно передать номер
  карты и одноразовый код президенту или администратору через контакт,
  который уже известен клубу. Личный ключ входа никому передавать нельзя.

• В клубном офисе открой «Лига / Болельщики» → «Заявки». Проверь, что
  с тобой связался реальный игрок или сотрудник. Сверь номер и роль, нажми
  «Подтвердить», введи код и подтверди проверку. Заявку можно отклонить.
  Чтобы снять выданный знак, найди карту в разделе «Члены клуба» и нажми
  «Отозвать знак».

• Игрок получает голубую отметку с футболкой, сотрудник — золотую со щитом.
  Знак виден в кабинете и на карте. В рейтинге он появится при согласии
  на участие и после первого рассчитанного прогноза. Участники получают
  одинаковые очки за одинаковый результат. Знак не даёт прав в клубном
  офисе. Смена ника снимает знак и отменяет ожидающую заявку.

• Для блокировки найди карту по нику или номеру, например #0021. Нажми
  «Заблокировать», укажи причину и срок в 24 часа, 7 или 30 дней либо
  до ручного снятия. Владелец увидит причину при входе с правильным ключом.
  В общий рейтинг причина не попадает. Блокировка завершает сеанс, убирает
  карту из рейтинга и отменяет заявку. Прогнозы и очки сохраняются.
  Разблокировать можно досрочно во вкладке «Блокировки». После этого
  владелец входит по прежнему ключу и сам включает участие в рейтинге.
  Ограничение относится к конкретной карте. Оно не исключает регистрацию
  другой карты тем же человеком. Действия руководства записываются в журнал.

ЧТО ДЕЛАЮТ КОМАНДЫ

Копия исходников, история версий Worker и экспорт D1 сохраняются в новой
папке Razryvateli-backup-… в твоём профиле Windows. Держи её в закрытом месте.
Не отправляй содержимое database.sql в чат и не загружай его в репозиторий.
Архив не заменяет корневые package.json, package-lock.json, wrangler.jsonc
и worker/seed.mjs. Не импортируй seed повторно. Нужен прежний ADMIN_TOKEN
длиной от 32 символов. Новые секреты не нужны. Старый адрес сайта не меняется.

Скрипт verify-33.mjs запускает 14 наборов проверок. build-33.cjs загружает
зависимости через npm во временный каталог, выполняет npm audit и Next.js
build. Прежняя сборка остаётся в out.before-33-… при наличии out. Корневой
набор зависимостей остаётся прежним. Обе миграции можно применять повторно.
На 3.3 первая уже выполнена. Второй запуск schema-3.3.1.sql после публикации
добавляет пропущенные профили карт, созданных на старой версии во время
обновления. Существующие профили сохраняются.

Если потребуется откат, в Cloudflare открой Worker fc-razryvateli-v2 →
Deployments и верни прежнюю версию из versions.txt. Данные D1 откат Worker
не восстанавливает. Блокировки из 3.3.1 не действуют в версии 3.3.
Для проекта 2.9.1–2.9.5 сначала выполни подготовку по README-3.0.txt.

Проверки выполнялись на локальной копии, в Chromium и эмуляторе D1.
В Windows PowerShell и на действующей базе клуба команды не запускались.
