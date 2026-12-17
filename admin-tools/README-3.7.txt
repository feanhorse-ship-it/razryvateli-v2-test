ФК «РАЗРЫВАТЕЛИ»  •  ВЕРСИЯ 3.7  •  15 декабря 2026
Симулятор «Президент клуба» / Расстановка и трансляция

1. Установка через Windows PowerShell

Скачай install37.cjs и razryvateli-release-3.7.zip в «Загрузки».
ZIP не распаковывай. Установщик от 3.6 для этого архива не подходит.
Нужны Node.js 24, доступ к npm и аккаунт Cloudflare с доступом к проекту.
Для переноса карьеры на всякий случай открой «Управление карьерой» →
«Скачать сохранение». Карьера хранится в браузере, в копию D1 она не входит.
Если вносил собственные изменения в исходники, проверь их до установки.
Закрой локальный сервер и на время установки приостанови правки на сайте.

Запускай из папки проекта с wrangler.jsonc. Прежний путь к ней

Set-Location "$HOME\Downloads\razryvateli-v2-test\razryvateli-v2-test"

Для обновления с 3.4, 3.5 или 3.6 с уже установленной лигой выполни одну строку

node "$HOME\Downloads\install37.cjs" --deploy

Только при обновлении с 3.0–3.3.1 вместо неё используй команду с прежними миграциями

node "$HOME\Downloads\install37.cjs" --deploy --old

Обе команды запускают публикацию. Без --deploy установщик только сверит ZIP
и локальную конфигурацию. С 3.4–3.6 новые таблицы и секреты не требуются.
Если Wrangler не авторизован, войди в аккаунт клуба, проверь его и повтори
нужную команду установки.

npx.cmd wrangler login
npx.cmd wrangler whoami

Установщик проверяет контрольную сумму архива и привязку CLUB_DB.
В профиле Windows создаётся уникальная папка Razryvateli-backup-37-…
с копией файлов, историей версий Worker и экспортом D1. Не отправляй
никому database.sql и ключи. Затем запускаются 19 наборов проверок,
сборка и публикация fc-razryvateli-v2. При ошибке прочитай сообщение
и проверь, успел ли Wrangler опубликовать версию. При необходимости
предыдущая версия Worker доступна в Cloudflare → Deployments. Откат
Worker не возвращает локальные файлы или данные D1.
После публикации обнови страницу Ctrl+F5.
https://fc-razryvateli-v2.feanhorse.workers.dev/fans/president/

2. Состав и карточки

Открой «Состав». На схеме семь футболок с игровыми позициями. В стандартной
заявке Дмитрий Барменков играет ЦЗ, Артём Третьяков — ЛВ, Даниил Яворский —
ПВ, Платон Цветков — ЦФ. Нажми «Поменять местами», затем по очереди
нажми на двух полевых игроков. Для выхода со скамейки открой карточку
запасного и выбери, кого заменить. Автоподбор заново распределяет всех
доступных игроков. При нехватке профильных игроков возможны замены
вне позиции. В карточке показаны основное амплуа и место на поле.

На сайте стартовые навыки сверяются с опубликованными карточками клуба
через /api/content. В ранее начатой карьере сверка идёт по имени и ID.
Заработанные прибавки сохраняются, навык ограничен 99. Не меняются
покупки, история, деньги, результаты и тренировки. Прерванный до выбора
матч 3.6 завершается по прежним правилам. После выбора применяются карты.

В «Состав» → «Карточки клуба» видно, сколько футболистов получили оценки.
При необходимости нажми «Обновить с сайта». При отсутствии новой карты
сохраняется прежняя база. Для новичков без карты используются игровые
параметры. Изменения в симуляторе не редактируют раздел «Команда».

Отдельный HTML работает без подключения к сайту. В нём есть девять
футболистов исходной заявки. Для переноса оценок открой симулятор на сайте
и выбери «Состав» → «Карточки клуба» → «Скачать рейтинги». В HTML в том же
разделе нажми «Загрузить рейтинги» и выбери скачанный JSON. Карточки
обновят текущую карьеру. Для переноса целой карьеры используй меню
«Управление карьерой» → «Загрузить из файла». Это другой вид сохранения.

3. Матч

Синие атакуют вправо. В 2D показаны ключевые эпизоды. Стрелка отмечает
главного участника. Переключатель «Пауза после эпизода» удерживает итог
каждого момента до кнопки «Далее». В автоматическом режиме на чтение
остаётся не менее 5,5 секунды, для длинных текстов больше. Скорость ×1,
×2 и ×4 относится к движению. Переключатель и скорость сохраняются
в браузере, если доступно локальное хранилище. Можно перемотать к
решению тренера или результату. В отчёте нажми на минуту для повтора.
При системном ограничении движения игра сразу переходит к выбору
и отчёту, где доступна полная хроника.

В эпизоде с пустыми воротами шанс промаха зависит от удара и запаса сил.
У Платона Цветкова он выше на 35 процентных пунктов. В него уже включено
15% на удар в обратную сторону от всех его ударов по пустым воротам.
Он также может забить. Это игровая особенность «Барбос», остальные удары
и опубликованный рейтинг не получают за неё штрафа. События вымышлены.

4. Проверка и ручная установка

Сборка и браузерная логика проверялись локально с Node.js 24 и Chromium.
В проверке установщика вызовы Windows и Cloudflare имитировались.
Если выбрал автоматическую установку, команды ниже повторять не нужно.
При ручной установке копируй текст из этого файла с сохранением переносов
строк. Не пересылай многострочный код через мессенджер. Для 3.0–3.3.1
поменяй $needsLeague на $true. Блок в конце публикует сайт.


& {
    $ErrorActionPreference = 'Stop'
    $needsLeague = $false
    $site = "$HOME\Downloads\razryvateli-v2-test\razryvateli-v2-test"
    $zip = "$HOME\Downloads\razryvateli-release-3.7.zip"
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss-fff"
    $backup = Join-Path $HOME ("Razryvateli-backup-" + $stamp)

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
    foreach ($item in $items) { Copy-Item -LiteralPath $item -Destination $backup -Recurse -Force }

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

    if ($needsLeague) {
        foreach ($ver in @('3.3','3.3.1','3.4')) {
            npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file "worker/schema-$ver.sql"
            if ($LASTEXITCODE -ne 0) { throw "Ошибка миграции $ver" }
        }
    }

    npx.cmd wrangler deploy --config wrangler.jsonc --name fc-razryvateli-v2
    if ($LASTEXITCODE -ne 0) { throw 'Ошибка публикации Worker' }
    if ($needsLeague) {
        npx.cmd wrangler d1 execute CLUB_DB --config wrangler.jsonc --remote --file=worker/schema-3.3.1.sql
        if ($LASTEXITCODE -ne 0) { throw 'Сайт опубликован. Повтори последнюю команду d1 execute для карт, выданных во время обновления' }
    }

    Start-Process 'https://fc-razryvateli-v2.feanhorse.workers.dev/fans/president/'
    Write-Host "Обновление 3.7 опубликовано. Резервная копия в $backup"
}

