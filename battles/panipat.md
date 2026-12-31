# PANIPAT

- Date: 21 APRIL 1526
- Terrain: plain
- River: none
- Town: left
- Town name: PANIPAT TOWN
- Winner: BABUR
- Result: MUGHAL VICTORY

## Armies

| Side | Name | Troops | Note | Color | Dress |
| --- | --- | --- | --- | --- | --- |
| bottom | IBRAHIM LODI | 50,000 | + 1,000 war elephants | #c4342d | auto |
| top | BABUR | 12,000 | cannons, matchlocks, cavalry | #2f6fe0 | auto |

## Units

| ID | Army | Type | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | bottom | infantry | 50 | 84 | 58 | 18 | 0 | 0 | 0 |
| Ll | bottom | cavalry | 13 | 84 | 14 | 15 | 0 | 0 | 0 |
| Lr | bottom | cavalry | 87 | 84 | 14 | 15 | 0 | 0 | 0 |
| El | bottom | elephants | 50 | 70 | 58 | 5 | 0 | 0 | 0 |
| Ct | top | carts | 50 | 27 | 60 | 1 | 0 | 0 | 0 |
| Gn | top | cannons | 50 | 25 | 52 | 1 | 0 | 0 | 0 |
| Bc | top | infantry | 50 | 20 | 54 | 6 | 0 | 0 | 0 |
| By | top | cavalry | 50 | 10 | 26 | 6 | 0 | 0 | 0 |
| Tr | top | cavalry | 18 | 14 | 12 | 12 | 0 | 0 | 0 |
| Tl | top | cavalry | 87 | 14 | 12 | 12 | 0 | 0 | 0 |

## Phase 1: LODI ADVANCES

- Caption: A far larger army marches on Babur
- Troops left: 50,000 / 12,000
- Label: Lc = IBRAHIM LODI
- Label: By = BABUR

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | 50 | 66 | 58 | 18 | 0 | 0 | 0 |
| Ll | 15 | 66 | 14 | 15 | 0 | 0 | 0 |
| Lr | 85 | 66 | 14 | 15 | 0 | 0 | 0 |
| El | 50 | 52 | 56 | 5 | 0 | 0 | 0 |

## Phase 2: THE CART LINE HOLDS

- Caption: Tied carts protect Babur's guns and infantry
- Troops left: 48,600 / 11,900
- Label: Ct = CARTS AND GUNS
- Effect: arrows from Bc to El

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | 50 | 54 | 56 | 18 | 0 | 0 | 0 |
| Ll | 17 | 54 | 14 | 15 | 0 | 0 | 0 |
| Lr | 83 | 54 | 14 | 15 | 0 | 0 | 0 |
| El | 50 | 40 | 52 | 5 | 0 | 0 | 0.05 |

## Phase 3: THE FRONT NARROWS

- Caption: Lodi's men are squeezed into a small space
- Troops left: 46,800 / 11,750
- Label: Lc = NO ROOM TO TURN
- Effect: arrows from Bc to Lc

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | 50 | 50 | 45 | 21 | 0 | 0 | 0.03 |
| Ll | 27 | 53 | 13 | 18 | 0 | 0 | 0.06 |
| Lr | 73 | 53 | 13 | 18 | 0 | 0 | 0.06 |
| El | 50 | 37 | 44 | 5 | 0 | 0 | 0.1 |

## Phase 4: THE FLANKS RIDE AROUND

- Caption: Babur's cavalry rides around both sides
- Troops left: 44,500 / 11,600
- Label: Tr = FLANKING CAVALRY
- Label: Tl = FLANKING CAVALRY
- Effect: arrows from Tr to Ll
- Effect: arrows from Tl to Lr

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tr | 8 | 56 | 30 | 5 | 90 | -20 | 0.04 |
| Tl | 92 | 56 | 30 | 5 | 90 | 20 | 0.04 |

## Phase 5: THE CANNONS OPEN FIRE

- Caption: Elephants turn back into their own troops
- Troops left: 40,500 / 11,450
- Label: Gn = CANNONS
- Effect: cannons from Gn to El
- Effect: arrows from Bc to Lc

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| El | 50 | 47 | 42 | 12 | 0 | 0 | 0.3 |
| Lc | 50 | 52 | 44 | 22 | 0 | 0 | 0.08 |
| Tr | 22 | 74 | 40 | 5 | 45 | -80 | 0.03 |
| Tl | 78 | 74 | 40 | 5 | -45 | -80 | 0.03 |

## Phase 6: SURROUNDED

- Caption: Lodi's army is attacked from every side
- Troops left: 35,500 / 11,200
- Label: Lc = IBRAHIM LODI
- Effect: cannons from Gn to Lc
- Effect: arrows from Tr to Lc
- Effect: arrows from Tl to Lc
- Effect: arrows from Bc to Lc

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | 50 | 52 | 36 | 20 | 0 | 0 | 0.06 |
| Ll | 35 | 53 | 10 | 18 | 0 | 0 | 0.08 |
| Lr | 65 | 53 | 10 | 18 | 0 | 0 | 0.08 |
| El | 50 | 50 | 36 | 14 | 0 | 0 | 0.25 |
| Tr | 32 | 70 | 42 | 6 | 45 | -90 | 0.02 |
| Tl | 68 | 70 | 42 | 6 | -45 | -90 | 0.02 |

## Phase 7: IBRAHIM LODI FALLS

- Caption: The sultan is killed and his army breaks
- Troops left: 30,000 / 11,000
- Soldiers shown: 42% / 95%
- Label: Lc = IBRAHIM LODI
- Effect: arrows from Bc to Lc

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Lc | 50 | 54 | 30 | 18 | 0 | 0 | 0.45 |
| Ll | 38 | 64 | 12 | 18 | 0 | 0 | 0.8 |
| Lr | 62 | 64 | 12 | 18 | 0 | 0 | 0.8 |
| El | 50 | 60 | 34 | 16 | 0 | 0 | 0.7 |
| Bc | 50 | 34 | 40 | 6 | 0 | 30 | 0.05 |
| By | 50 | 20 | 26 | 6 | 0 | 0 | 0 |

## Background

The app ignores this section. It is here for your own notes.

Babur of Kabul met Ibrahim Lodi, Sultan of Delhi, near the town of Panipat. Babur had far fewer men, so he rested one flank on the town and covered his centre with carts tied together, with guns placed between them. The larger Lodi army bunched up in front of this line. Babur's cavalry then rode around both flanks, a wide flanking move, and attacked from the sides and rear. Ibrahim Lodi was killed, and Mughal rule in India began.

## About the numbers

- Army sizes are estimates. One common estimate gives Babur 12,000 men and Lodi 50,000 to 70,000 with 1,000 elephants. Another gives 15,000 against 100,000.
- About 20,000 Lodi soldiers are often said to have been killed.
- The numbers inside each phase are simulated. No source records them step by step.
- Babur's own account suggests his archers did more of the damage than the cannons.

## Where to check

- https://en.wikipedia.org/wiki/First_Battle_of_Panipat
- https://www.historyofwar.org/articles/battles_panipat_first.html
