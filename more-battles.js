// More battles that are built in, kept as battle files (.md). Add your own here in the same way.
const MORE_BATTLES = [
  { page: "Battle of Mu'tah", names: ['mutah'], also: ['629', 'khalid', 'zayd', 'jafar', 'byzantine', 'byzantines'], md: `# MU'TAH

- Date: SEPTEMBER 629 (8 AH)
- Terrain: desert
- River: none
- Town: none
- Winner: MUSLIMS
- Result: KHALID SAVES THE ARMY

## Armies

| Side | Name | Troops | Note | Color | Dress |
| --- | --- | --- | --- | --- | --- |
| bottom | MUSLIMS | 3,000 | led by four commanders in turn | #1f8a4c | auto |
| top | BYZANTINES | 100,000 | traditional figure, disputed | #b8322f | auto |

## Units

| ID | Army | Type | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Center | bottom | infantry | 50 | 80 | 26 | 10 | 0 | 0 | 0 |
| Left | bottom | cavalry | 28 | 80 | 14 | 10 | 0 | 0 | 0 |
| Right | bottom | cavalry | 72 | 80 | 14 | 10 | 0 | 0 | 0 |
| Rear | bottom | infantry | 50 | 92 | 26 | 6 | 0 | 0 | 0 |
| Main | top | infantry | 50 | 26 | 56 | 16 | 0 | 0 | 0 |
| WingA | top | cavalry | 10 | 27 | 18 | 15 | 0 | 0 | 0 |
| WingB | top | cavalry | 90 | 27 | 18 | 15 | 0 | 0 | 0 |
| Reserve | top | infantry | 50 | 10 | 84 | 8 | 0 | 0 | 0 |

## Phase 1: 3,000 FACE A HUGE ARMY

- Caption: Both armies meet near the village of Mu'tah
- Troops left: 3,000 / 100,000
- Label: Center = MUSLIM ARMY
- Label: Main = BYZANTINES AND ALLIES

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 69 | 26 | 10 | 0 | 0 | 0 |
| Left | 28 | 69 | 14 | 10 | 0 | 0 | 0 |
| Right | 72 | 69 | 14 | 10 | 0 | 0 | 0 |
| Rear | 50 | 80 | 26 | 6 | 0 | 0 | 0 |
| Main | 50 | 34 | 56 | 16 | 0 | 0 | 0 |
| WingA | 10 | 36 | 18 | 15 | 0 | 0 | 0 |
| WingB | 90 | 36 | 18 | 15 | 0 | 0 | 0 |
| Reserve | 50 | 17 | 84 | 8 | 0 | 0 | 0 |

## Phase 2: ZAYD CARRIES THE BANNER

- Caption: He leads the army and is martyred
- Troops left: 2,999 / 100,000
- Label: Center = ZAYD IBN HARITHA (RA)
- Effect: arrows from Main to Center

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 57 | 28 | 10 | 0 | 0 | 0.02 |
| Left | 27 | 59 | 15 | 10 | 0 | 0 | 0.02 |
| Right | 73 | 59 | 15 | 10 | 0 | 0 | 0.02 |
| Rear | 50 | 70 | 26 | 6 | 0 | 0 | 0 |
| Main | 50 | 43 | 54 | 17 | 0 | 0 | 0.02 |
| WingA | 11 | 48 | 18 | 15 | 0 | 0 | 0.02 |
| WingB | 89 | 48 | 18 | 15 | 0 | 0 | 0.02 |

## Phase 3: JA'FAR TAKES THE BANNER

- Caption: He leads next and is martyred
- Troops left: 2,996 / 100,000
- Label: Center = JA'FAR IBN ABI TALIB (RA)
- Effect: arrows from Main to Center
- Effect: arrows from Center to Main

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 60 | 28 | 10 | 0 | 0 | 0.03 |
| Left | 27 | 62 | 15 | 10 | 8 | 0 | 0.03 |
| Right | 73 | 62 | 15 | 10 | -8 | 0 | 0.03 |
| Rear | 50 | 72 | 26 | 6 | 0 | 0 | 0 |
| Main | 50 | 45 | 54 | 17 | 0 | 20 | 0.03 |
| WingA | 13 | 57 | 18 | 15 | 0 | 0 | 0.03 |
| WingB | 87 | 57 | 18 | 15 | 0 | 0 | 0.03 |

## Phase 4: ABDULLAH TAKES THE BANNER

- Caption: The third commander is martyred too
- Troops left: 2,992 / 100,000
- Label: Center = ABDULLAH IBN RAWAHA (RA)
- Effect: arrows from Main to Center

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 65 | 27 | 10 | 0 | 0 | 0.05 |
| Left | 29 | 67 | 15 | 10 | 12 | 0 | 0.05 |
| Right | 71 | 67 | 15 | 10 | -12 | 0 | 0.05 |
| Rear | 50 | 76 | 26 | 6 | 0 | 0 | 0 |
| Main | 50 | 49 | 54 | 17 | 0 | 30 | 0.03 |
| WingA | 14 | 65 | 17 | 15 | 0 | 0 | 0.04 |
| WingB | 86 | 65 | 17 | 15 | 0 | 0 | 0.04 |

## Phase 5: KHALID TAKES COMMAND

- Caption: The army chooses him as its new leader
- Troops left: 2,988 / 100,000
- Dusk: 0.4
- Label: Center = KHALID IBN AL-WALID (RA)
- Effect: arrows from Center to Main

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 70 | 26 | 10 | 0 | 0 | 0 |
| Left | 28 | 70 | 14 | 10 | 0 | 0 | 0 |
| Right | 72 | 70 | 14 | 10 | 0 | 0 | 0 |
| Rear | 50 | 80 | 26 | 6 | 0 | 0 | 0 |
| Main | 50 | 43 | 54 | 17 | 0 | 10 | 0.02 |
| WingA | 12 | 52 | 17 | 15 | 0 | 0 | 0.02 |
| WingB | 88 | 52 | 17 | 15 | 0 | 0 | 0.02 |

## Phase 6: NIGHT: THE WINGS SWITCH

- Caption: Traditional account: he changes the lines
- Troops left: 2,988 / 100,000
- Dusk: 1
- Label: Left = LEFT GOES RIGHT
- Label: Right = RIGHT GOES LEFT

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Left | 72 | 72 | 14 | 10 | 0 | 0 | 0 |
| Right | 28 | 72 | 14 | 10 | 0 | 0 | 0 |
| Center | 50 | 82 | 26 | 8 | 0 | 0 | 0 |
| Rear | 50 | 72 | 26 | 7 | 0 | 0 | 0 |
| Main | 50 | 36 | 54 | 17 | 0 | 0 | 0 |
| WingA | 11 | 40 | 17 | 15 | 0 | 0 | 0 |
| WingB | 89 | 40 | 17 | 15 | 0 | 0 | 0 |

## Phase 7: AN ORDERLY WITHDRAWAL

- Caption: Khalid brings the rest of the army home
- Troops left: 2,988 / 100,000
- Dusk: 0.1
- Label: Rear = KHALID IBN AL-WALID (RA)

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Center | 50 | 101 | 26 | 8 | 0 | 0 | 0 |
| Rear | 50 | 91 | 26 | 7 | 0 | 0 | 0 |
| Left | 72 | 92 | 14 | 10 | 0 | 0 | 0 |
| Right | 28 | 92 | 14 | 10 | 0 | 0 | 0 |
| Main | 50 | 33 | 54 | 17 | 0 | 0 | 0 |

## Background

The app ignores this section. It is here for your own notes.

About 3,000 Muslims met a much larger Byzantine and allied Arab army near the village of Mu'tah, in today's Jordan. Zayd ibn Haritha led first, then Ja'far ibn Abi Talib, then Abdullah ibn Rawaha. All three were martyred. The army then chose Khalid ibn al-Walid, who brought the rest of the force home safely.

## About the numbers and the result

- 100,000 Byzantines is the figure of al-Waqidi. Ibn Ishaq gives 200,000. Modern historians think both are far too high. Walter Kaegi suggests no more than about 10,000.
- Muslim sources name 12 martyrs. Some modern writers think the losses were heavier. Byzantine losses are unknown, so their number does not change in the video.
- The result is disputed. Some sources call it a Byzantine victory. Later Muslim historians called it a success because most of the army returned. The video names no winner. The "Winner" line above only sets the color of the last banner.
- The night change of the wings is a well-known traditional account of Khalid's plan. It is not in the Wikipedia article listed below, so check it with a seerah book or a teacher.
- All movements are simulated. The commanders are shown only as name labels.

## Where to check

- https://en.wikipedia.org/wiki/Battle_of_Mu%27tah
- https://islamweb.net/en/article/158269
` },
  { page: 'Battle of Cannae', names: ['cannae'], also: ['216', 'hannibal', 'carthage', 'carthaginians', 'roman', 'romans', 'rome'], md: `# Cannae

- Date: 2 August 216 BC
- Terrain: steppe
- River: right
- Town: none
- Tactic: encirclement
- Winner: Hannibal
- Winner troops: 50,000
- Winner troops at end: 42,000
- Winner note: 10,000 cavalry
- Loser: Rome
- Loser troops: 76,000
- Loser troops at end: 10,000
- Loser note: 6,000 cavalry
- Elephants: no
- Result: Hannibal wins
` }
];
