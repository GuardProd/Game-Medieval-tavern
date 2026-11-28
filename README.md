# Медный котёл

Первая играбельная версия средневекового симулятора таверны. Откройте `index.html` в браузере. Игра работает локально, без сборки и сервера.

## Как играть

1. Выберите гостя у стола или на панели заказов. Примите заказ, приготовьте и подайте его.
2. Заработайте 34 монеты и откройте кухню в «Улучшениях». Гости начнут заказывать похлёбку и жаркое.
3. Наймите Анну за 28 монет. Она принимает заказы и подаёт готовые блюда, вы готовите.

В смене шесть гостей. После последнего заказа откройте итоги и начните новый день. На клавишах **1–5** можно запустить приготовление выбранного блюда, на **пробеле** — поставить игру на паузу. Прогресс сохраняется в текущем браузере.

## Графика

Изометрия, тёплая палитра и пропорции героев опираются на коллаж `Reference/style.pur`. Для игры заново созданы интерьер, персонажи и еда. Готовые файлы лежат в `assets/`, генерация выполнена встроенным ImageGen.

<details>
<summary>Промпты для графики</summary>

**Зал**

> Use case: stylized-concept. Original isometric game environment plate for a cozy medieval tavern management game, wide landscape 3:2. Hand-painted detailed stylized 3D diorama look, art direction somewhere between a tactile miniature set and a polished management game. A single modest late-medieval European inn's common room as a complete isometric dollhouse cutaway from above, front two walls removed completely, two full back walls with dark oak half-timber beams, worn ochre plaster and deep warm stonework. A heavy L-shaped oak serving counter at the LEFT side with small copper tap and barrels behind it. THREE clear separate table groups with solid wooden square tables, benches and seats along the central, right and lower-right parts of the floor. A warm stone hearth set into the RIGHT back wall toward upper right. Small candles, mugs and honest period objects. Heavy exposed beams on the back walls, worn terracotta and quarry-stone floor, muted copper and amber fireside light, sage / olive shadows. Show the entire room and keep the front open. The cutaway tapers into cool near-black olive, dark textured backdrop with subtle vignette, no distracting external landscape. Fill most of frame with tavern; minimal margin around model. Assets will be used behind interactable game markers. Readable floor and table silhouettes with soft painterly edges. No people or animals, no icons, no labels, no text, no fantasy, no glowing magic, no weapons. Render premium cohesive detail and material texture. Camera orthographic 3/4 overhead.

**Меню**

> Use case: stylized-concept. Single asset atlas of EXACTLY SIX distinct isolated hand-painted isometric icon items for a realistic medieval tavern video game menu, six equally spaced positions in a strict 3 column x 2 row grid, separate each item with wide transparent gutters, transparent background across entire image. Top row, left to right: oak tankard full of amber ale with ivory foam, a dark green glass bottle next to a small goblet of red wine, rustic round crusty bread loaf with a wedge of pale cheese. Bottom row, left to right: ceramic bowl of hearty medieval stew, a roast chicken leg on a small brown serving plate, a brass room key. All items centered in their exact cells, do not overlap cell edges, consistent size, same 3/4 view, rich warm amber light and subtle natural colors, high contrast wood/ceramic textures in readable chunky silhouettes. Elegant detailed hand-painted 3D board-game prop. No letters, no annotations, no grids or visible separators, no backgrounds, no decorative sparkles or panels.

**Персонажи**

> Use case: stylized-concept. Sprite atlas of precisely FOUR separate full-body medieval European tavern civilian NPCs for an original isometric tavern-management game, in equal 2-column by 2-row square grid on genuinely transparent backdrop. Wide empty transparent gutters between cells. All four figures fully visible from the top of the head through the shoes, fit inside individual cells with margins and no overlaps. Each figure takes up roughly 82% cell height and sits in center. Upper left: stocky dark-haired bearded merchant in muted russet and tan wool doublet; upper right: brown-haired young woman in forest-green working dress and cream linen apron, holding a wooden tray level; lower left: mature woman visitor in dusty burgundy linen dress and modest cream head scarf; lower right: middle-aged male traveler in slate-blue hood and worn brown tunic with a tiny brown bag. Stand at ease, all faces three-quarter to camera. Stylized chunky handcrafted miniature 3D proportions with slightly larger heads and readable silhouettes, warm candlelit details, tastefully painterly. Orthographic high 3/4 game perspective appropriate to an isometric interior. No weapons, no armor, no fantasy or magic, no text, no backdrops, no ground tile or shadows outside silhouettes.

</details>
