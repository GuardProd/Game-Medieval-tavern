# Медный котёл

Горизонтальный браузерный прототип средневековой таверны. Откройте index.html в браузере и нажмите «Начать смену». На телефоне поверните экран. Сборка и сервер для локального запуска не нужны.

## Первый экран

- В зале три стола. Гость входит, идёт к своему месту и садится. Анна подходит, записывает заказ и относит листок хозяину у стойки.
- Листок появляется на панели после передачи. Нажмите на него, чтобы увидеть гостя, время и состав заказа. Номер стола показывает, чем занят гость.
- Часы идут с 09:00 до 19:00 за 45 секунд активной игры. После ухода гостей можно начать следующий день. Пауза, сворачивание страницы и переход в портретный режим останавливают смену. Прогресс сохраняется в текущем браузере.
- Снизу находятся станции «Зал», «Кухня» и «Бар». В этом прототипе открыт зал.

Модель смены и маршруты находятся в hall.js, отрисовка и покадровая анимация 2D-персонажей — в hall-art.js, интерфейс — в game.js. Игровой референс для разделения работы по станциям — [Papa's Pizzeria, справка Flipline Studios](https://i.flipline.com/games/papaspizzeria/faq.html).

## Графика и шрифт

Зал и мебель созданы встроенным ImageGen и сохранены в assets/hall. Персонажи рисуются и анимируются в Canvas. Рукописный шрифт Caveat и его лицензия хранятся в assets/fonts. Коллаж проекта находится в Reference/style.pur.

<details>
<summary>Промпты ImageGen</summary>

**Зал**

> Use case: stylized-concept. Original landscape 2D background illustration for a mobile medieval inn management game, very wide composition around 2:1. Hand-inked and painted charming European storybook game art, flat color shapes, fine slightly irregular dark sepia ink outlines, subtle gouache paper texture, warm palette of ochre, terracotta, honey pine, moss green and worn sandstone. This is a playable ROOM, not a splash illustration, no UI, no text. Single continuous common room, all the floor clear for modular furniture and characters. Camera looking from front and moderately high down at an almost orthographic 2D three-quarter side-on cutaway, walls mostly horizontal across the top third and floor filling the bottom two-thirds with shallow perspective. Crucial geography: a broad wooden exterior door OPEN inward at the FAR LEFT on the back wall, clearly painted blue-grey daylight visible inside the doorway near x14% of the composition and its floor threshold near y38%; a tall diamond-lattice window just to its right; timber and rough warm beige plaster across the back wall; a small safely enclosed stone hearth burning along the back wall near x68%, with two small wall lamps, and shelves of green and amber bottles above the right end, x83–96%. Narrow left and right side wall cutaway, no front wall. Open worn warm russet/umber plank floor, floorboards and shadows subdued and readable, no furniture or rugs anywhere across the floor as all tables, seats and counter will be added as moving gameplay pieces. The whole scene fully fills the frame to the edges, with the foreground floor extending beyond the image at bottom. Welcoming modest late medieval inn, no fantasy, no 3D modeling look, no photo realism, no character silhouettes, no text, no furniture on floor, no roofs, no sky except doorway/window. Deliberate professional background for a hand-drawn 2D animated game.

**Мебель**

> Use case: stylized-concept. Transparent sprite asset atlas for an original authentic-feeling late medieval inn, exactly FOUR separate isolated furniture pieces in a strict square two-by-two grid. Keep each piece CENTERED fully inside its quadrant with wide transparent gutters and some small empty margins on ALL sides, no overlap. TOP LEFT: a round wooden tavern table, unobstructed legs, a single unlit mug and a tiny candle upon the tabletop. TOP RIGHT: a plain small round backless wooden stool, only one stool. BOTTOM LEFT: long simple straight wooden tavern service counter in landscape orientation distinguished by a carved dark wood front, a small brass bell and one half folded piece of blank cloth on the top, no contents behind it. BOTTOM RIGHT: small squat round-sided wooden cask, no other items. All viewed consistently in orthographic slightly elevated front 3/4 view, broad top faces visible, front edges almost horizontal, painted in charming hand-inked 2D European storybook game artwork, flat color shapes, irregular dark sepia ink outlines, honey pine, terracotta and umber, gouache paper texture. Avoid modern objects or fantasy, no glossy 3D, no drop shadows on the ground, no backdrop, no character, no lettering. Real transparent alpha throughout background. Do not join pieces.

</details>
