# Battle Name

- Date: 1 January 1500
- Terrain: green
- River: none
- Town: none
- Winner: Blue Army
- Result: Blue victory

## Armies

| Side | Name | Troops | Note | Color | Dress |
| --- | --- | --- | --- | --- | --- |
| bottom | Red Army | 20,000 | infantry and cavalry | #c4342d | turban |
| top | Blue Army | 15,000 | infantry and cannons | #2f6fe0 | helmet |

## Units

| ID | Army | Type | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | bottom | infantry | 50 | 80 | 40 | 12 | 0 | 0 | 0 |
| R2 | bottom | cavalry | 16 | 80 | 16 | 12 | 0 | 0 | 0 |
| B1 | top | infantry | 50 | 22 | 44 | 8 | 0 | 0 | 0 |
| B2 | top | cannons | 50 | 29 | 40 | 1 | 0 | 0 | 0 |
| B3 | top | cavalry | 88 | 20 | 14 | 12 | 0 | 0 | 0 |

## Phase 1: Red advances

- Caption: The Red Army marches toward the Blue line
- Troops left: 20,000 / 15,000
- Label: R1 = RED INFANTRY

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 50 | 55 | 40 | 12 | 0 | 0 | 0 |
| R2 | 18 | 56 | 16 | 12 | 0 | 0 | 0 |

## Phase 2: Cannons open fire

- Caption: Blue cannons break up the Red attack
- Troops left: 16,000 / 14,600
- Label: B2 = CANNONS
- Effect: cannons from B2 to R1
- Effect: arrows from B1 to R1

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 50 | 48 | 38 | 13 | 0 | 0 | 0.1 |
| B3 | 90 | 52 | 14 | 12 | 0 | 0 | 0 |

## Phase 3: Blue cavalry attacks the rear

- Caption: Horsemen ride around and strike from behind
- Troops left: 9,000 / 14,000
- Label: B3 = BLUE CAVALRY

| Unit | X | Y | Width | Depth | Turn | Curve | Scatter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 50 | 50 | 32 | 14 | 0 | 0 | 0.3 |
| R2 | 14 | 90 | 18 | 14 | 0 | 0 | 0.8 |
| B3 | 50 | 74 | 50 | 6 | 0 | -100 | 0 |

## How to use this file

Copy this file, rename it, and change the values above. Then press **Attach .md** in Battle Reel Maker and choose the file. The app ignores everything from this heading down.

## The map

The field is 100 wide and 100 deep. X goes from 0 (left) to 100 (right). Y goes from 0 (top) to 100 (bottom). X and Y are the middle of the unit. The "bottom" army starts near Y 80 and the "top" army starts near Y 20.

## Values you can use

- Terrain is one of steppe, plain, desert, green, snow.
- River and Town are none, left or right.
- Town name is optional. It puts a name on the town, for example `- Town name: Panipat town`.
- Type is one of infantry, cavalry, chariots, elephants, carts, cannons.
- Winner must be spelled exactly like one of the army names.
- Color is a code like #c4342d.
- Dress is what the soldiers wear in the 3D film. Use turban (Arab, Indian, Afghan and Ottoman armies), helmet (armoured medieval armies, Mughals, Mongols), crested (Greeks, Romans, Carthage) cap (Persians, Huns, Egyptians) or coat (armies in Europe and America after 1600, with muskets). With auto, or with no Dress column, the app chooses by the army's name.

## Position values

- Width and Depth are the size of the unit. A wide, thin line could be 50 by 6.
- Turn rotates the unit in degrees. 0 is a normal horizontal line and 90 is a vertical line.
- Curve bends the line in degrees. Above 0 the ends bend down, below 0 the ends bend up. 60 is a crescent, 200 or more wraps around the enemy.
- Scatter is 0 for tight ranks and about 0.5 for troops in disorder. At 1 the unit fades out and leaves the battle.
- Make every unit at least 12 wide, or it will look too small on a phone.

## Phase settings

- Use 3 to 8 phases. 6 or 7 works best for a 30 second video.
- Caption is one short sentence, up to about 50 letters, that says what is happening. It appears under the phase title.
- Troops left is always the bottom army first, then the top army. It is required.
- Label puts a name tag on a unit. Use one or two per phase. For a spot on the map, write its X and Y with a comma: `- Label: 71,31 = THE GAP`.
- A unit with a label also gets an arrow when it moves far. In the 3D film the camera follows the labeled units, so label the unit that matters most in each phase.
- Effect adds arrows or cannon fire between two units.
- Dusk darkens the scene, from 0 to 1. It is optional.
- Camera is optional and only for the 3D film: high shows the whole field, close goes to the first labeled unit, fight goes into the fighting. Example: `- Camera: high`. Without it the app chooses the shot.
- Soldiers shown is optional, for example 60% / 95%. Use it when troops leave the battle instead of falling.
- The table lists where units end up at the end of the phase. Leave out units that do not move.

## Getting a new battle written for you

Give this file to Claude and ask: "Write a battle file in exactly this format for the Battle of ___. Use real commanders, tactics and dates, and list your sources at the end." Check the facts before you publish the video.
