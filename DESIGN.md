---
version: alpha
name: Little Days — Personal Photo Gallery
description: Minimal light photo gallery with chronological memories and restrained controls.
colors:
  background: "#FFFFFF"
  foreground: "#111111"
  primary: "#111111"
  primary-foreground: "#FFFFFF"
  primary-hover: "#292929"
  primary-active: "#404040"
  surface: "#F5F5F5"
  surface-secondary: "#FAFAFA"
  surface-hover: "#EBEBEB"
  surface-active: "#E0E0E0"
  text-secondary: "#6B6B6B"
  text-placeholder: "#737373"
  text-note: "#737373"
  text-form-secondary: "#737373"
  text-tertiary: "#A3A3A3"
  border: "#E8E8E8"
  border-control: "#8A8A8A"
  focus: "#111111"
  focus-separation: "#FFFFFF"
  disabled-background: "#EFEFEF"
  disabled-foreground: "#6B6B6B"
  error: "#B42318"
  error-surface: "#FFF4F2"
  warning: "#7A4800"
  warning-surface: "#FFF8E8"
  glass-surface: "rgba(255, 255, 255, 0.75)"
  glass-foreground: "#111111"
  overlay: "rgba(0, 0, 0, 0.32)"
typography:
  h1:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.125
    letterSpacing: "-0.025em"
  h1-wide:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  h2:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  h3:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.333
    letterSpacing: "-0.01em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  secondary:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
    letterSpacing: "0em"
  caption:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.385
    letterSpacing: "0em"
  button:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.333
    letterSpacing: "0em"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
  page-mobile: "16px"
  page-tablet: "24px"
  page-desktop: "32px"
  gallery-mobile: "8px"
  gallery-tablet: "10px"
  gallery-desktop: "12px"
rounded:
  control: "12px"
  image: "16px"
  preview: "12px"
  alert: "12px"
  dialog: "20px"
  full: "9999px"
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    maxWidth: "1280px"
  gallery:
    gapMobile: "{spacing.gallery-mobile}"
    gapTablet: "{spacing.gallery-tablet}"
    gapDesktop: "{spacing.gallery-desktop}"
    minCardWidth: "8.5rem"
    imageWidth: "100%"
    imageHeight: "auto"
  month-heading:
    typography: "{typography.h3}"
    textColor: "{colors.foreground}"
    fontWeight: "600"
    marginBottom: "{spacing.md}"
    groupGap: "{spacing.xl}"
  memory-card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    imageRadius: "{rounded.image}"
    dateTypography: "{typography.secondary}"
    dateFontWeight: "500"
    dateColor: "{colors.foreground}"
    noteColor: "{colors.text-note}"
    noteFontWeight: "400"
    noteTypography: "{typography.secondary}"
    captionGap: "{spacing.xs}"
    imageCaptionGap: "{spacing.sm}"
    shadow: "none"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.button}"
    minHeight: "44px"
    paddingInline: "20px"
    rounded: "{rounded.full}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    minHeight: "44px"
    rounded: "{rounded.full}"
  button-secondary-hover:
    backgroundColor: "{colors.surface-hover}"
  button-secondary-active:
    backgroundColor: "{colors.surface-active}"
  button-disabled:
    backgroundColor: "{colors.disabled-background}"
    textColor: "{colors.disabled-foreground}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    borderColor: "{colors.border-control}"
    placeholderColor: "{colors.text-placeholder}"
    typography: "{typography.body}"
    minHeight: "48px"
    padding: "12px"
    rounded: "{rounded.control}"
  textarea:
    minHeight: "144px"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
  photo-upload:
    minHeight: "120px"
    backgroundColor: "{colors.surface-secondary}"
    borderColor: "{colors.border-control}"
    rounded: "{rounded.preview}"
  alert:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.secondary}"
    padding: "{spacing.md}"
    rounded: "{rounded.alert}"
  alert-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error}"
  alert-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.warning}"
  dialog:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    maxWidth: "420px"
    padding: "{spacing.lg}"
    rounded: "{rounded.dialog}"
    shadow: "0 8px 32px rgba(0, 0, 0, 0.10)"
  glass-control:
    backgroundColor: "{colors.glass-surface}"
    textColor: "{colors.glass-foreground}"
    backdropFilter: "blur(16px)"
    minHeight: "44px"
    minWidth: "44px"
  glass-control-fallback:
    backgroundColor: "{colors.background}"
  focus:
    outlineColor: "{colors.focus}"
    outlineWidth: "2px"
    outlineOffset: "3px"
    separationColor: "{colors.focus-separation}"
  feedback:
    transitionDuration: "120ms"
    coverHoverTransitionDuration: "200ms"
    transitionTiming: "ease-out"
    savedHighlightDuration: "6500ms"
    imageOverlay: "rgba(0, 0, 0, 0.15)"
    labelBackground: "rgba(0, 0, 0, 0.72)"
    labelColor: "#FFFFFF"
---

# Little Days — Visual Design System

## Overview

Утверждено пользователем 11 ноября 2026 года. Направление **Minimal iOS-inspired Personal Photo Gallery** заменяет прежнее **digital scrapbook**. Primary reference — Cosmos; secondary — Apple Photos; glass UI служит ориентиром только для отдельных элементов управления. Это адаптивное веб-приложение, а не копия нативного iOS.

Принципы: фотографии первичны; хронология предсказуема; действия узнаваемы; интерфейс нейтрален; доступность важнее визуального эффекта; материалы отделяют управление от содержимого. Тексты и продуктовая логика определяются актуальным PRD.md.

Главный экран согласован пользователем 12 ноября 2026 года. Дизайн-система применяется к Log in, Memories, просмотру записи, созданию, редактированию, подтверждениям, ошибкам и состояниям хранения.

Источники: [Google DESIGN.md spec](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md), [Apple HIG Markdown](https://developer.apple.com/design/human-interface-guidelines.md), [shadcn/ui Theming](https://ui.shadcn.com/docs/theming). Изучены HIG design-principles, layout, typography, color, materials, accessibility, navigation-and-search, tab-bars, buttons, alerts и progress-indicators. HTML HIG требует JavaScript; отдельный feedback.md недоступен, использованы Alerts и Progress indicators. Численные CSS-параметры ниже — решения Little Days, не буквальный перевод нативных единиц Apple.

## Colors

Белый фон, чёрные основные действия, нейтральные серые поверхности. Цвет приходит из фотографий. Текст foreground имеет контраст 18.88:1 на белом; text-secondary — 5.33:1 на белом и 4.89:1 на surface. border-control — 3.45:1 на белом. error на error-surface — 6.10:1.

text-tertiary имеет лишь 2.52:1 на белом и не используется для необходимой информации: дат, подсказок, счётчиков, placeholder. border — декоративная граница, border-control — необходимая для распознавания поля. Ошибка сообщается текстом и цветом. Warning/error допустимы только для соответствующих состояний.

Ошибки и подтверждения операций используют существующие Alert. Ограничения локального хранения описаны в PRD.md.

## Typography

Единый системный font stack из токенов; SF Pro не скачивается и не распространяется. При стандартном корневом размере 16 px: H1 32 px, широкий H1 40 px; H2 24 px; H3 18 px; body 16 px; secondary 14 px; caption 13 px; button 15 px. H1-wide применяется с 900 px. Month-heading — h3, 18 px, вес 600, #111111; вторичен фотографиям, но заметнее дат. Дата — 14 px/500/#111111; заметка — 14 px/400/#737373, максимум две строки с многоточием. Пустой заметке не резервируется строка.

Использовать rem, сохранять масштабирование и перенос текста. Никаких serif, декоративного italic, прописных надзаголовков или чрезмерного трекинга. Поля используют body 16 px. Значения line-height и letter-spacing определены в YAML.

## Layout

12 ноября 2026 утверждена **Natural-ratio Sequential Masonry** без новой библиотеки. Фиксированное 4:5, cover и letterboxing/contain-поля убраны. Каждое фото занимает ширину карточки с естественной высотой и скруглением16px.

Содержимое центрируется, max-width 1280 px включает внутренние поля. После компактного хедера лента начинается с месячных групп или пустого состояния. Отступ от хедера до ленты — 24 px.

| Viewport | Колонки | Поля | Gap |
| --- | --- | --- | --- |
| 320–599 px | 2 | 16 px | 8 px |
| 600–899 px | 2 | 24 px | 10 px |
| 900–1199 px | 3 | 24 px | 12 px |
| 1200 px и шире | 4 | 32 px | 12 px |

При ширине менее 320 px или увеличенном тексте число колонок уменьшается при необходимости. Минимальная ширина карточки 8.5rem, но карточка не должна создавать горизонтальное переполнение при ещё меньшей доступной ширине. Ширина обложки на 1440 px при max-width контейнера — около 295 px; на 1024 px — около 317 px. Это осознанный переход числа колонок, а не уменьшение изображений ради дополнительной колонки.

Статические заголовки November 2026, October 2026 формируют отдельные группы по date. Порядок групп — новые месяцы первыми; внутри date по убыванию, затем createdAt по убыванию. Каждая группа имеет собственный masonry-контейнер. DOM хронологический; карточки размещаются в кратчайшую колонку, при равенстве слева направо. Верхние координаты не убывают; общие горизонтальные ряды не требуются. Следующий месяц расположен ниже самой длинной колонки предыдущего. CSS columns, dense и order для перестановки карточек запрещены. Нет новых фильтров, переключателей, календаря, страниц и счётчиков.

Общий AppHeader использует контейнер до 1280 px и поля 16/24/32 px, как Memories. Wordmark Little Days состоит из Georgia Italic и плотного системного sans-serif. Цвет #111111, оба слова стоят на общей базовой линии. На экране входа используется тот же wordmark. В хедере ленты справа стоят Add memory и иконка Log out в одной строке. Кнопка выхода имеет доступное имя, зону 44×44 px, скругление 12 px и фон #F3F3F3, который темнеет при наведении. На узком экране сокращаются зазоры и размер wordmark.

Back выровнен по левому краю общего контейнера. Формы Add и Edit центрируются ниже Back с max-width 720 px. Между полями 24 px, между подписью и полем 8 px.

Экран Log in использует колонку до 400 px на белом фоне. В ней последовательно размещены Little Days, заголовок, короткое пояснение о деморежиме, подписанные поля Email и Password и чёрная кнопка Log in на всю ширину. Поля используют общие размеры, скругления и обводку фокуса. Ошибки формата и пустых полей показаны рядом с полем, ошибка учётных данных — в общем Alert. Add memory находится в заголовке ленты.

На просмотре Back отделён от действий записи. От 900 px фото и информация расположены в колонках 60/40, на более узких экранах — друг под другом. Основное фото сохраняет пропорции и скругление 16 px. Его высота ограничена 72% видимой высоты на десктопе и 46% на мобильных. Справа или ниже — дата, нейтральное Edit, деструктивное Delete и полный текст. Кнопки могут переноситься под дату. Удаление подтверждается в общем AlertDialog.

Галерея начинает с первого фото. При двух или трёх фото точки размером 8 px и с зазором 7 px центрируются под основным фото. Чёрная точка обозначает активный кадр, серые — остальные. Миниатюры всех фото размером 52×52 px стоят справа вертикально, если экран двухколоночный и левая область шириной от 480 px. В остальных случаях миниатюры образуют горизонтальный ряд под точками. Активная миниатюра выделена тонким контуром, обе группы синхронизированы через aria-pressed. Компактные кнопки точек имеют высоту 44 px, а миниатюры дают более широкую область нажатия. На обложке карточки количество фото обозначают две или три точки на компактном тёмном фоне, вне потока masonry.

## Elevation & Depth

Карточки и форма без теней. Диалог целевой системы получает только тень из токенов. Стекло необязательно на Memories; нельзя добавлять его ради эффекта. Материал допустим для существующих кнопок поверх фотографий на последующем этапе.

Glass: белый 75%, blur 16 px, чёрная иконка, hit area минимум 44×44 CSS px. Проверять на светлых и тёмных фото. Для отсутствия backdrop-filter, prefers-reduced-transparency и prefers-contrast: more использовать непрозрачный белый фон; в forced colors — системные цвета. Не использовать вторичный серый текст поверх стекла. Не добавлять нижнюю навигацию.

## Shapes

Изображения 16 px; превью, поля, Alert 12 px; диалог 20 px; кнопки-капсулы full. Скруглять само фото, без дополнительного контейнера или бумажных полей. Исходные изображения не менять.

## Components

### Галерея и карточка

Одна карточка — одно воспоминание, обложка photos[0]. Фото width:100%, height:auto, в исходных пропорциях, без фиксированного aspect-ratio, обрезания, деформации и серой подложки. Оригинальный Blob не меняется. Дата под изображением, затем до двух строк заметки при её наличии. Полный текст и исходные пропорции сохраняются в данных. Без заметки нет пустого текстового блока. Зазор после фото 8 px, между датой и заметкой 4 px. У карточки нет рамки, тени, поворота или фонового контейнера.

Вся карточка является ссылкой на просмотр записи. При клавиатурном фокусе видна обводка из токена focus. Ошибка изображения сохраняет функциональную заглушку.

Подсветка новой карточки длится 6500 мс. Единый слой rgba(0,0,0,0.15) покрывает область фото и повторяет скругление 16 px. Just added — компактная подпись внутри фото, белый текст на фоне rgba(0,0,0,0.72), с отступами 8 px. После добавления выполняются автопрокрутка и установка фокуса. Подтверждения операций используют Alert с ролью status.

На устройствах с hover и точным указателем этот же слой плавно появляется и исчезает при наведении на фото за 200 мс с ease-out. Если действует Just added, слой остаётся на тех же 15%, пока активно хотя бы одно из двух состояний. Высота карточки, пропорции фото и оформление даты и заметки сохраняются. На остальных устройствах подсветка при добавлении затухает за 120 мс. При prefers-reduced-motion переход отключён.

### Пустое состояние

No memories yet; Add a few photos to start your collection.; Add your first memory. Без бумажной иллюстрации и большого декоративного контейнера. Существующая photo-иконка 32 px, вертикальные внутренние отступы 32 px, между текстом и действием 16 px. Верхняя Add memory остаётся.

### Кнопки и состояния

Button сохраняется. Основная чёрная капсула, белый текст; hover #292929, active #404040. Вторичная поверхность surface, hover surface-hover, active surface-active. Нет подъёма или увеличения при наведении. Для обычных кнопок минимальная зона нажатия составляет 44×44 CSS px, высота растёт при переносе текста. Видимые точки фотогалереи могут быть меньше, поскольку обозначают текущий кадр. У интерактивных точек зона нажатия должна оставаться удобной. В текущей галерее точка 8×8 px находится внутри компактной кнопки 15×44 px с доступным именем и видимым фокусом. Для выбора того же фото доступны миниатюры 52×52 px с более широкой зоной нажатия.

Add memory и Edit используют общие токены капсулы и отступов 12 px по вертикали и 20 px по горизонтали. Edit остаётся нейтральной вторичной кнопкой. Delete сохраняет компактные отступы и деструктивный цвет.

Focus: 2 px outline, offset 3 px; поверх фото дополнительное белое отделение. Disabled действительно блокирует действие, использует отдельные цвета без общего opacity. Ошибки текстом, с сохранением выбранных фотографий и текста.

### Форма и диалог

Input, Textarea, Label, Alert и AlertDialog сохраняются. Дата нативная, максимум локальное сегодня, повторная проверка при сохранении. Photos 1–3 JPEG/PNG/WebP, до 10 МБ; первое фото Cover. Загрузка крупная, миниатюры квадратные, при нехватке места переносятся; кнопка удаления имеет hit area 44×44. Note (optional) до 1000 символов со счётчиком. Сохраняются ошибки у полей, частичное принятие файлов и отсутствие потери формы при ошибке.

AlertDialog сохраняет начальный фокус Cancel, Tab/Shift+Tab, Escape и возврат фокуса. beforeunload остаётся нативным. Форма и диалог оформлены по единой белой дизайн-системе. В текущем этапе тексты и поведение не меняются.

### Доступность и обратная связь

Обычный текст ≥4.5:1; необходимые границы и состояния ≥3:1. Не полагаться только на цвет. Сохранять accessible names, aria-describedby, роли сообщений и порядок клавиатуры. Не запрещать zoom. Проверять 200% текст и reflow при 400% zoom; действия не обрезаются. Длинные заметки и даты переносятся.

prefers-reduced-motion отключает переходы и плавную автопрокрутку, но сохраняет сообщение и статическую подсветку сохранения. Обработка файлов использует текущий Opening photos…, без фиктивных процентов и новых анимаций. Нативные date/file controls могут выглядеть по-разному между платформами.

### Применение токенов

YAML — нормативные значения; текст поясняет применение. Общие токены находятся в :root, стили существующих экранов — в .little-days-app, стили портального диалога — .discard-content. Галерея сохраняет отдельные .memories-page правила. Сопоставление shadcn/ui: background/foreground, primary/primary-foreground, muted→surface, muted-foreground→text-secondary, border, input→border-control, ring→focus, destructive→error. Новые UI-библиотеки не добавляются. app.css переопределяет прежнее оформление формы, не изменяя компоненты или их логику.

## Do's and Don'ts

Сохранять сортировку, локальную дату, фотографии, UX-тексты и функции. Проверять пустое/заполненное состояние, длинный текст, ошибки, фокус и большие шрифты. Использовать кэш исходных размеров для стабильности; первая загрузка ранее не измеренного фото может уточнить высоту и перерасчитать позиции.

Интерфейс использует системный sans-serif, за исключением wordmark. За пределами текущего дизайна остаются бежево-оливковая палитра, декоративные надзаголовки и слоганы, пастельные акценты, цветные градиенты, тяжёлые тени, бумажные эффекты, стекло на всех поверхностях, социальные функции, поиск, фильтры, календарь, статистика, нижняя навигация и тёмная тема.

Группировка по месяцам согласована как визуальная организация, без изменения модели данных. Главный экран согласован; текущий этап распространяет дизайн на существующую форму и состояния. Новые экраны требуют отдельного согласования.


### Уточнение 12 ноября 2026

Историческая итерация contain заменена согласованной Natural-ratio Sequential Masonry; фиксированная область4:5 больше не применяется.

### Уточнение 12 ноября 2026 — единая система существующих экранов

Основной фон #FFFFFF и текст #111111; вторичный текст формы и заметок #737373 используется на белом фоне (контраст 4.74:1), а не поверх #F5F5F5 (там контраст ниже 4.5:1). На серых Alert используется #111111, disabled-текст #6B6B6B. Ошибки — #B42318 с существующими пояснениями; предупреждения файлов — функциональная warning-палитра. Цвет не используется как декоративный акцент.

Форма: крупная первая зона загрузки 144 px высотой на всю ширину; после добавления — три компактные квадратные позиции. Удаление фото имеет область нажатия 44×44 px. Нативное поле Date на всю ширину, высота минимум 48 px, описание 16 px, высота минимум 144 px. Заголовок 32/40 px; контролы 12 px radius, кнопки-капсулы. Кнопки переносятся при нехватке места. Подсказки и счётчики 13 px, ошибки 14 px. Dialog использует белый фон, radius20 px, системный заголовок24 px, нейтральные Cancel/OK; высота ограничена viewport с внутренней прокруткой. Hover/active изменяют поверхность без движения, focus — видимый контур, disabled — отдельные цвета без общего opacity. Processing сохраняет текущую блокировку и сообщения, без декоративных анимаций.

Применены релевантные веб-адаптации Apple HIG Buttons, Text fields, Accessibility: понятные подписи и состояния, минимум44 CSS px для действий, логичный Tab-порядок, сохранение масштаба и ошибок возле полей. Существующие Button, Input, Textarea, Label, Alert, AlertDialog сохранены; новых UI-библиотек нет.

### Natural-ratio Sequential Masonry — 12 ноября 2026

Размещение выполняется отдельно для каждого месяца, в неизменном DOM-порядке date desc/createdAt desc. Ширина колонок и gap сохраняют брейкпоинты2/2/3/4. Для каждой следующей карточки выбирается минимальная нижняя граница колонок; при равенстве — левая колонка. Высота учитывает фото, дату и до двух строк описания. Не используются CSS columns, dense, order, положительный tabindex или перемещение DOM.

Размеры фотографий кэшируются только в WeakMap по существующему объекту Photo, что не меняет модель или механизм хранения. Атрибуты width/height резервируют пропорции при повторном отображении. Первая загрузка может уточнить высоту после получения размеров. ResizeObserver следит за контейнером и карточками; расчёт сгруппирован через requestAnimationFrame, одинаковые значения не создают бесконечные обновления. Смена ширины, текста, подписей и добавление записей приводят к новому расчёту. При недоступности измерения остаётся обычная CSS Grid с естественной высотой фото.

Overlay15% и Just added привязаны к реальной области фото, таймер6500ms и reduced motion сохранены. Автопрокрутка к новой записи уточняется после получения размеров обложки. Дата14px/500/#111111, описание14px/400/#737373, две строки; месяцы18px/600/#111111. Серый фон допустим для Alert, но не как заполнение обложки.

### Сверка для промежуточной сдачи — 12 ноября 2026

Пользователь принял текущий интерфейс. Актуальная реализация соответствует Natural-ratio Sequential Masonry, утверждённой типографике и общему стилю формы/состояний. Серые поверхности Alert допустимы; серого letterboxing у изображений нет. Шесть shadcn/ui-компонентов реально используются. Предыдущие этапы4:5/cover и4:5/contain сохраняются в истории PRD, но не являются текущими требованиями.

Референсы: Cosmos — основной (изображения галереи и просмотра предоставлены пользователем); Apple Photos — дополнительный (месяцы, адаптивность, скругления); iOS glass UI — для материалов управления. Точные публичные URL конкретных прикреплённых снимков не предоставлены. Пользователь приложит основной визуальный референс к сдаче самостоятельно. Указанные выше ссылки Apple HIG, Google DESIGN.md и shadcn/ui — изученные документы, а не ссылки на пользовательские изображения.

На момент промежуточной сдачи просмотр, редактирование, удаление, IndexedDB и mock-вход оставались задачами итогового этапа. Виртуализация, проверка со скринридерами и Safari не входили в ту сверку.


## UI polish — 2026-11-30

Delete сохраняет красный текст и получает скруглённую светло-красную подложку при наведении. Back не имеет подложки, при наведении стрелка смещается на 4 px. В ленте поверх фото размещены стеклянные круглые кнопки Edit/Delete и стрелки переключения; на устройствах без hover кнопки видимы. Точки показывают активное фото. Успешные создание, правка и удаление показывают тёмный pill-toast на 3,8 секунды. Анимации отключаются при reduced motion.


## Иконки и фото-навигация — 2026-11-30

Интерфейс использует собственные outline SVG в согласованной тонкой манере; SF Symbols не встраиваются в веб-приложение из-за условий лицензии Apple. Кнопки Edit/Delete над карточкой — светлое полупрозрачное стекло rgba(255,255,255,.25), blur 16 px, тонкая светлая граница и белая иконка. Стрелки ленты — только белые chevron без подложки, строго на 50% высоты фото. Стрелки открытого просмотра — светлые круглые glass-кнопки на 50% высоты контейнера основного фото. Лента закрепляет пропорции обложки; дополнительные фото внутри неё кадрируются через object-fit:cover, а открытый просмотр сохраняет полное фото. Переключение в ленте использует короткое затухание; reduced motion отключает его.


## Единая система иконок — 2026-11-30

Текущая реализация использует lucide-react (ISC) для всех иконок приложения: Plus, ChevronLeft/Right, Pencil, Trash2, X, Image, Leaf и LogOut. Основной размер 20 px, strokeWidth 1.75; существующие области нажатия сохранены. Декоративных границ у круглых glass-кнопок нет; видимый focus-visible остаётся. Стрелки ленты находятся в 12 px от краёв фото и на 50% его высоты. Стрелки просмотра закреплены на 50% высоты контейнера основного изображения; hover меняет фон без изменения transform. Причиной прежнего скачка было более специфичное общее правило hover, сбрасывавшее transform центрирования.

