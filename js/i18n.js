"use strict";
// ======================================================
//  Языки: русский (основной) и английский. Tx('русская строка') → перевод
// ======================================================
let LANG = 'ru';
const EN_DICT = {
  // --- меню и экраны
  'БИТВА В КЛЕТКУ': 'CHECKERED BATTLE', 'Битва в Клетку': 'Checkered Battle', 'Checkered Battle': 'A war in a notebook', 'ПРОДОЛЖИТЬ': 'CONTINUE', 'НОВАЯ ИГРА': 'NEW GAME', 'МАГАЗИН': 'SHOP', 'Магазин': 'Shop',
  '♪ Музыка: вкл': '♪ Music: on', '♪ Музыка: выкл': '♪ Music: off', '🔊 Звук: вкл': '🔊 Sound: on', '🔈 Звук: выкл': '🔈 Sound: off', '🎬 Трейлер': '🎬 Trailer', '🛒 Магазин': '🛒 Shop',
  '← Меню': '← Menu', '← Назад': '← Back', 'Уровни': 'Levels', 'Точим фломастеры…': 'Sharpening markers…', 'Сначала начни новую игру': 'Start a new game first', 'Сначала пройди уровень ': 'First beat level ',
  'Выбери сложность': 'Choose difficulty', 'Выбор нельзя будет изменить в этой игре': 'You cannot change it later in this game', 'Внимание: текущий прогресс будет удалён!': 'Warning: current progress will be erased!',
  'ПРОСТОЙ': 'EASY', 'ОГНЕВОЙ РУБЕЖ': 'FRONT LINE', 'НАСТОЯЩАЯ ВОЙНА': 'REAL WAR', 'Простой': 'Easy', 'Огневой рубеж': 'Front Line', 'Настоящая война': 'Real War',
  'Спокойная оборона для знакомства.': 'A calm defense to learn the game.', 'Враги слабее, чернил больше.': 'Weaker enemies, more ink.',
  'Враги крепче, волны длиннее.': 'Tougher enemies, longer waves.', 'Для тех, кто уже освоился.': 'For those who know the ropes.', 'Медалей больше в 1,25 раза.': '1.25× more medals.',
  'Враги почти вдвое крепче и быстрее,': 'Enemies almost twice as tough,', 'боссы ещё сильнее, чернил меньше.': 'bosses even stronger, less ink.', 'Зато медалей в 1,5 раза больше!': 'But 1.5× more medals!',
  ' · уровень ': ' · level ', ' медалей': ' medals', 'Босс: ': 'Boss: ', '  ·  Волн: ': '  ·  Waves: ', 'Новый враг: ': 'New enemy: ', 'Враги: пехота': 'Enemies: infantry', '  ·  Погода: ': '  ·  Weather: ',
  'Улучшение бойцов до ': 'Upgrades up to level ', ' уровня  ·  выбери до 5 бойцов': '  ·  pick up to 5 soldiers', 'Нажми на бойца — посмотри, кто он, и возьми в отряд': 'Tap a soldier to see who he is and add him to the squad',
  'В отряде: ': 'Squad: ', 'В БОЙ! ▶': 'FIGHT! ▶', 'Ур. ': 'Lv. ', 'ВЗЯТЬ ✓': 'TAKE ✓', 'УБРАТЬ': 'REMOVE', 'ЗАКРЫТЬ': 'CLOSE', 'В отряде уже 5 бойцов': 'Squad already has 5 soldiers',
  'Цена': 'Cost', ' чернил': ' ink', 'Роль': 'Role', 'поддержка': 'support', 'Урон': 'Damage', ' по площади': ' area', 'Скорострельность': 'Fire rate', ' выстр./сек': ' shots/sec', 'Дальность': 'Range', 'вся карта': 'whole map',
  'По самолётам ✈': 'Anti-air ✈', 'да': 'yes', 'нет': 'no', 'Броня': 'Armor', 'пробивает': 'pierces',
  'Медали дают за победы и звёзды': 'Medals come from victories and stars', 'с ': 'from lv ', '-го уровня': '', 'МАКС': 'MAX', ' — куплено!': ' — bought!', 'Не хватает медалей': 'Not enough medals',
  'ДАЛЬШЕ ▶': 'NEXT ▶', 'ПОНЯТНО!': 'GOT IT!', 'ПАУЗА': 'PAUSE', 'Продолжить': 'Resume', 'Музыка: ': 'Music: ', 'Звуки: ': 'Sound: ', 'вкл': 'on', 'выкл': 'off', 'Заново': 'Restart', 'Выйти к уровням': 'Back to levels', ' · уровень  ': ' · level ',
  'ПОБЕДА В ВОЙНЕ!': 'WAR WON!', 'ПОБЕДА!': 'VICTORY!', 'База устояла! HP ': 'The base held! HP ', ' (первая победа!)': ' (first win!)', 'Открыт уровень ': 'Unlocked level ', 'Все 10 уровней пройдены. Ты — настоящий командир!': 'All 10 levels done. You are a true commander!',
  'К УРОВНЯМ': 'LEVELS', 'ЕЩЁ РАЗ': 'AGAIN', 'ПОРАЖЕНИЕ': 'DEFEAT', 'ЗАНОВО': 'RETRY', 'База пала…': 'The base has fallen…', 'Попробуй других бойцов или прокачку в магазине': 'Try other soldiers or shop upgrades',
  'Пропустить ▶▶': 'Skip ▶▶', 'Коснись, чтобы продолжить': 'Tap to continue', '🌐 Русский': '🌐 English',
  // --- бой
  'ЧЕРНИЛА: ': 'INK: ', 'ВОЛНА ': 'WAVE ', 'НАЧАТЬ ВОЛНУ!': 'START WAVE!', ' СКОРОСТЬ ×': ' SPEED ×', 'Тапай по каплям чернил на карте!': 'Tap ink drops on the map!', 'Нажми на бойца — улучшить/стереть': 'Tap a soldier to upgrade/erase',
  ': веди пальцем по карте и отпусти': ': drag on the map and release', 'Капли упали на карту — тапни, чтобы собрать!': 'Ink dropped on the map — tap to collect!', 'Выбери бойца внизу и нарисуй его у дороги': 'Pick a soldier below and draw him by the road',
  'Готов? Жми «НАЧАТЬ ВОЛНУ!»': 'Ready? Press "START WAVE!"', '⚠ не дай доехать до базы!': '⚠ don\'t let it reach the base!', 'Не дай доехать до базы!': 'Don\'t let it reach the base!', 'макс ': 'max ', '✕ стереть': '✕ erase',
  'Тут нельзя!': 'Not here!', 'Мало чернил!': 'Not enough ink!', 'ВОЛНА ПРОЙДЕНА!': 'WAVE CLEARED!', '+30 чернил': '+30 ink', 'Готовься — идёт босс: ': 'Get ready — boss incoming: ', 'УРОВЕНЬ ': 'LEVEL ', 'Уровень ': 'Level ',
  ' прорвался на базу!': ' broke into the base!', 'Враги захватили базу…': 'The enemy took the base…', 'ПОДКРЕПЛЕНИЕ!': 'REINFORCEMENTS!', 'коснись, чтобы пропустить': 'tap to skip', 'БАБАХ!': 'KABOOM!', 'БАХ!': 'BANG!',
  // --- уровни
  'Опушка': 'Forest Edge', 'Ферма': 'Farm', 'Зимний лес': 'Winter Forest', 'Пустыня': 'Desert', 'Руины города': 'City Ruins', 'Болото': 'Swamp', 'Горный перевал': 'Mountain Pass', 'Побережье': 'Coast', 'Завод': 'Factory', 'Последний рубеж': 'Last Stand',
  // --- бойцы
  'Стрелок': 'Rifleman', 'Снайпер': 'Sniper', 'Пулемётчик': 'Machine Gunner', 'Гранатомётчик': 'Grenadier', 'Огнемётчик': 'Flamethrower', 'Миномёт': 'Mortar', 'Санитар': 'Medic', 'Зенитчик': 'AA Gunner', 'Базука': 'Bazooka',
  'Связист': 'Radio Operator', 'Минёр': 'Sapper', 'Тяжёлый пулемёт': 'Heavy MG', 'Офицер': 'Officer', 'ПТ-пушка': 'AT Gun', 'Снабженец': 'Supply Man', 'Автоматчик': 'SMG Trooper', 'Гаубица': 'Howitzer', 'Элитный снайпер': 'Elite Sniper', 'Наш танк': 'Our Tank',
  'Надёжный боец. Стреляет и по самолётам.': 'Reliable soldier. Shoots planes too.', 'Бьёт далеко, пробивает броню.': 'Long range, pierces armor.', 'Очень быстрая стрельба вблизи.': 'Very fast fire at short range.',
  'Гранаты поражают группу врагов.': 'Grenades hit groups of enemies.', 'Поджигает всех рядом. Враги горят.': 'Sets everyone nearby on fire.', 'Очень далеко, взрыв по площади. Не бьёт вплотную.': 'Very long range area blast. Can\'t hit up close.',
  'Лечит базу и снимает оглушение с бойцов рядом.': 'Heals the base and cures stunned soldiers nearby.', 'Сбивает самолёты: ×3 урон по воздуху.': 'Shoots down planes: ×3 damage to air.', 'Ракета ×2 по технике, пробивает броню.': 'Rocket: ×2 vs vehicles, pierces armor.',
  'Бойцы рядом стреляют на 30% быстрее.': 'Nearby soldiers fire 30% faster.', 'Ставит мины на дорогу рядом.': 'Plants mines on the nearby road.', 'Мощный «Максим». Стреляет и по воздуху.': 'Powerful Maxim gun. Hits planes too.',
  'Бойцы рядом бьют на 35% сильнее.': 'Nearby soldiers deal 35% more damage.', 'Огромный урон по технике, пробивает броню.': 'Huge damage to vehicles, pierces armor.', 'Приносит чернила: +6 каждые 7 секунд.': 'Brings ink: +6 every 7 seconds.',
  'Дёшево и быстро. Стреляет по воздуху.': 'Cheap and fast. Hits planes.', 'Бьёт по всей карте, но медленно.': 'Hits the whole map, but slowly.', 'Пуля пробивает двух врагов насквозь.': 'The bullet pierces two enemies.', 'Мощный выстрел по площади, пробивает броню.': 'Powerful area shot, pierces armor.',
  // --- враги и боссы
  'Пехотинец': 'Infantryman', 'Штурмовик': 'Stormtrooper', 'Мотоциклист': 'Motorcyclist', 'Щитоносец': 'Shield Bearer', 'Вражеский санитар': 'Enemy Medic', 'Сапёр': 'Saboteur', 'Броневик': 'Armored Car', 'Вражеский снайпер': 'Enemy Sniper',
  'Десантник': 'Paratrooper', 'Лёгкий танк': 'Light Tank', 'Элитный штурмовик': 'Elite Trooper', 'Танк': 'Tank', 'Бронегрузовик': 'Armored Truck', 'Генерал': 'General', 'Самоходка': 'Self-propelled Gun', 'Бомбардировщик': 'Bomber',
  'Амфибия': 'Amphibian', 'Сверхтяжёлый танк': 'Super-heavy Tank', 'Цеппелин': 'Zeppelin', 'Огнемётный танк': 'Flame Tank', 'Колосс': 'Colossus',
  'Обычный солдат врага.': 'A regular enemy soldier.', 'Быстрый, но слабый.': 'Fast but weak.', 'Крепкий, поджигает и оглушает бойцов рядом.': 'Tough, burns and stuns nearby soldiers.', 'Очень быстрый. Проносится мимо обороны.': 'Very fast. Rushes past defenses.',
  'Стальной щит: броня 7. Нужны снайперы и взрывы.': 'Steel shield: armor 7. Use snipers and explosives.', 'Лечит врагов рядом с собой.': 'Heals nearby enemies.', 'Бросает динамит в бойцов у дороги — оглушает.': 'Throws dynamite at roadside soldiers — stuns them.',
  'Техника с бронёй 5. Бейте базукой.': 'Vehicle with armor 5. Use bazookas.', 'Издалека оглушает ваших бойцов.': 'Stuns your soldiers from afar.', 'Падает с неба прямо на середину дороги.': 'Drops from the sky onto the middle of the road.',
  'Броня 6, стреляет по бойцам.': 'Armor 6, shoots at soldiers.', 'Быстрый и в бронежилете.': 'Fast and armored.', 'Стреляет по бойцам и оглушает их.': 'Shoots soldiers and stuns them.', 'При уничтожении из кузова выпрыгивает пехота.': 'When destroyed, infantry jumps out.',
  'Ускоряет и лечит своих, зовёт охрану.': 'Speeds up and heals his troops, calls guards.', 'Обстреливает бойцов издалека.': 'Shells soldiers from far away.', 'Летит прямо на базу и бомбит бойцов. Сбить могут только бойцы со значком ✈.': 'Flies straight to the base bombing soldiers. Only ✈ soldiers can shoot it.',
  'Плавучий танк. Сам чинится.': 'Floating tank. Repairs itself.', 'Огромная броня 9. Только пробивающее оружие!': 'Huge armor 9. Piercing weapons only!', 'Дирижабль сбрасывает десант. Цель для ✈.': 'Airship dropping paratroopers. A ✈ target.',
  'Сжигает и оглушает всех бойцов у дороги.': 'Burns and stuns all roadside soldiers.', 'Гигантский танк: стреляет, зовёт подкрепление.': 'Giant tank: shoots and calls reinforcements.',
  // --- погода
  'Снегопад': 'Snowfall', 'Песчаная буря': 'Sandstorm', 'Ливень': 'Downpour', 'Туман': 'Fog', 'Метель': 'Blizzard', 'Шторм': 'Storm', 'Заводской смог': 'Factory smog', 'Ночь': 'Night',
  'Песок закрывает обзор: дальность бойцов падает на 30%.': 'Sandstorm: sand blocks the view, range −30%.', 'Ливень: бойцы стреляют медленнее, враги вязнут в грязи. Бывают молнии!': 'Downpour: slower fire, enemies stuck in mud. Lightning strikes!',
  'Туман: дальность бойцов −30%, враги плохо видны.': 'Fog: range −30%, enemies hard to see.', 'Метель: враги медленнее, бойцы мёрзнут и стреляют реже.': 'Blizzard: enemies slower, soldiers freeze and fire less.',
  'Шторм с моря: ветер сдувает капли чернил, дальность меньше.': 'Sea storm: wind blows ink drops away, less range.', 'Смог: дальность −25%. Капли чернил живут дольше.': 'Smog: range −25%. Ink drops last longer.', 'Ночь: дальность −20%. Вспышки выстрелов освещают поле.': 'Night: range −20%. Muzzle flashes light the field.',
  // --- магазин
  'Боевая подготовка': 'Combat Training', 'Все бойцы +10% урона': 'All soldiers +10% damage', 'Запас чернил': 'Ink Reserve', '+25 чернил в начале боя': '+25 ink at battle start', 'Ловкие руки': 'Quick Hands', 'Капли живут дольше, больше летят сами': 'Drops last longer, more fly in by themselves',
  'Острый фломастер': 'Sharp Marker', 'Улучшения бойцов дешевле на 10%': 'Soldier upgrades 10% cheaper', 'Укрепление базы': 'Base Fortification', '+5 к здоровью базы': '+5 base HP', 'Пулемёт на базе': 'Base Machine Gun', 'База сама отстреливается': 'The base shoots back',
  'Минное поле у базы': 'Base Minefield', 'Мины у ворот при каждой волне': 'Mines at the gate every wave',
  // --- обучение
  'Как играть': 'How to play', 'Выбери бойца внизу экрана.': 'Pick a soldier at the bottom of the screen.', 'Проведи пальцем по карте у дороги и отпусти — боец нарисуется фломастером.': 'Drag your finger on the map by the road and release — the soldier gets drawn in marker.',
  'Бойцы стреляют сами. Не пускай врагов к базе!': 'Soldiers shoot on their own. Keep enemies away from the base!', 'Чернила': 'Ink', 'Чернила — твои деньги. Их дают убитые враги.': 'Ink is your money. Defeated enemies drop it.',
  'Часть капель летит сама, а часть падает на карту — тапай по ним или проведи пальцем.': 'Some drops fly in by themselves, others fall on the map — tap them or swipe over them.', 'Капли испаряются через несколько секунд!': 'Drops evaporate in a few seconds!',
  'Босс': 'Boss', 'В последней волне приезжает босс.': 'A boss arrives in the last wave.', 'Если босс доедет до базы — сразу поражение.': 'If the boss reaches the base — instant defeat.', 'Нажми на бойца, чтобы улучшить или стереть его.': 'Tap a soldier to upgrade or erase him.',
  'Отряд': 'Squad', 'Теперь бойцов больше пяти.': 'Now you have more than five soldiers.', 'Перед боем выбери до 5 бойцов, которых возьмёшь на миссию.': 'Before battle, pick up to 5 soldiers for the mission.', 'Новые бойцы: Гранатомётчик и Огнемётчик.': 'New soldiers: Grenadier and Flamethrower.',
  'Прокачка базы': 'Base upgrades', 'В магазине открылась прокачка базы:': 'Base upgrades are now in the shop:', 'укрепления (+здоровье), пулемёт на крыше и мины у ворот.': 'fortification (+HP), a rooftop MG and mines at the gate.', 'Медали дают за победы и звёзды.': 'Medals come from victories and stars.',
  'Погода': 'Weather', 'С этого уровня меняется погода.': 'From this level on, the weather changes.', 'Песчаная буря приходит волнами и уменьшает дальность бойцов.': 'Sandstorms come in waves and reduce soldiers\' range.', 'Значок погоды — в верхнем углу.': 'The weather icon is in the top corner.',
  'Уровень III': 'Level III', 'Бойцов теперь можно улучшать до III уровня.': 'Soldiers can now be upgraded to level III.', 'Уровень III — красные шевроны на флажке.': 'Level III — red chevrons on the flag.',
  'Воздух!': 'Air raid!', 'Самолёты летят по прямой, не по дороге.': 'Planes fly straight, not along the road.', 'Сбить их могут только бойцы со значком ✈.': 'Only soldiers with the ✈ icon can shoot them.', 'Зенитчик бьёт по самолётам втрое сильнее.': 'The AA Gunner deals triple damage to planes.',
  'Поддержка': 'Support', 'Связист ускоряет бойцов рядом, Офицер (позже) усиливает.': 'The Radio Operator speeds up nearby soldiers, the Officer (later) empowers them.', 'Минёр сам ставит мины на дорогу.': 'The Sapper plants mines on the road by himself.', 'Туман уменьшает дальность стрельбы.': 'Fog reduces firing range.',
  'Уровень IV': 'Level IV', 'Теперь бойцов можно улучшать до IV уровня — с золотой звездой.': 'Soldiers can now reach level IV — with a golden star.', 'Метель замедляет и врагов, и бойцов.': 'Blizzards slow both enemies and soldiers.',
  'Десант': 'Paratroopers', 'Десантники падают с неба прямо на дорогу.': 'Paratroopers drop from the sky onto the road.', 'Снабженец приносит чернила сам.': 'The Supply Man brings ink himself.', 'Шторм сдувает упавшие капли — собирай быстрее!': 'The storm blows fallen drops away — collect fast!',
  'Ночь: вспышки выстрелов освещают поле.': 'Night: muzzle flashes light the field.', 'Колосс — самый мощный враг. Готовь лучших бойцов!': 'The Colossus is the strongest enemy. Bring your best soldiers!',
  // --- трейлер
  'Mikhail Game Studio представляет.': 'Mikhail Game Studio presents.', 'Сначала были чернила. Чёрные… и синие.': 'In the beginning, there was ink. Black… and blue.', 'Пустое поле в клетку.': 'An empty field of squares.', 'А потом… началась война!': 'And then… the war began.',
  'Синие чернила пытаются захватить чёрные.': 'The blue ink wants to conquer the black.', 'Кто победит в этой схватке — решать вам.': 'Who will win this battle… is up to you.', 'Битва в Клетку!': 'Checkered Battle.',
  'представляет': 'presents', 'чёрные': 'black', 'синие': 'blue', 'ВОЙНА!': 'WAR!',
};
function Tx(s) { if (LANG !== 'en' || s == null) return s; const r = EN_DICT[s]; return r === undefined ? s : r }
function setLang(l) { LANG = l === 'en' ? 'en' : 'ru'; try { localStorage.setItem('checkered_battle_lang', LANG) } catch (e) { } document.documentElement.lang = LANG; document.title = LANG === 'en' ? 'Checkered Battle' : 'Битва в Клетку — Checkered Battle' }
(function () { let l = null; try { l = localStorage.getItem('checkered_battle_lang') } catch (e) { } if (!l) l = /^ru|^uk|^be|^kk/i.test(navigator.language || '') ? 'ru' : 'en'; setLang(l) })();
