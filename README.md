# Battle Reel Maker

Type the name of a battle and get a finished 9:16 3D film. The tool looks the battle up, writes a battle file (.md) with the facts, lets you check it, and turns it into a video with thousands of soldiers, labels, titles and sound. It is free: no account, no API key and no video editor.

![Four moments from a film made with this tool: the Battle of Hastings](preview.jpg)

## Run it

1. Download the ZIP and extract it. On GitHub, press the green **Code** button and then **Download ZIP**.
2. Open `index.html` in an up-to-date Chrome or Edge on a computer.
3. Type a battle, for example **Battle of Hastings**, and press **Create**.
4. The first time, press **Download and write**. This loads the AI writer (98 MB). It happens once.
5. Read the battle file that appears. Change anything you like, then press **Make video**.
6. When the video is ready, press **Download video**.

Panipat, Manzikert, Gaugamela, Mu'tah and Cannae are built in. They start at once and work without the internet.

The computer's graphics card draws every frame, so a 30 second film can take a few minutes. Keep the tab open and visible while it works. The page shows the time left.

When you send the video on WhatsApp, send it as a **Document**. Sent as a normal video, WhatsApp shrinks it and it looks blurry.

## Where the facts come from

| Part | Source |
| --- | --- |
| Names, leaders, date, place, troops, losses, result | Copied from the fact box of the battle's Wikipedia page |
| Which army did what, step by step | Found in the sentences of that page |
| Captions | Written by the AI writer. It may only shorten a sentence of the page, so it cannot add a name or a number |
| Where the blocks of soldiers stand | Worked out by the tool from the steps. It is a simulation, not a map of the real field |

The end of every battle file lists the original numbers and the original sentence for each step, with the link to the page. Compare them before you share a video. Wikipedia can be wrong, and the tool can misread a sentence: in a test with battles it had not seen before, about 1 step in 12 was wrong.

If Wikipedia gives a range such as 7,000 to 12,000, the file uses the middle. If it gives no number, the film says "Size not known".

## The AI writer

SmolLM2-135M-Instruct is a small language model made by Hugging Face (Apache 2.0 licence). It runs inside the browser on your computer. After the download it stays there, and nothing you type is sent to it over the internet. If a download breaks off, the next try goes on where it stopped.

**Write without AI** makes the same battle file with plain captions.

## Good to know

- It shows battles on land up to about 1900. Sea battles and modern wars are refused with a message.
- A siege is shown as two armies, without walls. The tool tells you so.
- For the first battles of Islam it writes (PBUH) and (RA) after honoured names, never puts the name of the Prophet on a figure, and keeps the camera far away.
- If the wrong battle was found, press one of the buttons next to **Not this battle?** or type the full name with the year.
- **3D film** is the normal style. **Map** is a flat view from above for a slow computer.

## Battle files

- `BATTLE.md` is an example in the format that the AI writer uses, with a list of everything you can change. Press **Attach .md** to use a file.
- `BATTLE_TEMPLATE.md` is for full control: it lists the position of every unit in every phase.
- The `battles` folder has finished files.

If a file has a mistake, the app says which line to correct.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `app.js` | Prompt box, battle file editor, progress and download |
| `facts.js` | Finds the battle on Wikipedia and reads its fact box and text |
| `story.js` | Finds the key moments in the text and puts them in order |
| `writer.js` | The AI writer: download, questions and checks |
| `ai-engine.js` | Open-source library (wllama, MIT) that runs the AI model in the browser |
| `battlefile.js` | Reads and writes battle files |
| `moves.js` | Turns the steps of a battle file into movements |
| `battles.js`, `more-battles.js` | The built-in battles |
| `tactics.js` | Movements for older battle files that name a tactic |
| `film.js` | 3D film: moves every soldier, chooses the camera shots, draws labels and text |
| `render3d.js`, `shaders.js` | 3D film: draws figures, ground, sun, shadows, dust and smoke |
| `models.js`, `poses.js` | 3D film: the figures and how they walk, ride, fight and fall |
| `terrain.js`, `troops.js`, `engine.js` | Map style |
| `sound.js` | Makes the drums, horns, crowd, hooves, swords and cannons |
| `video.js` | Exports the MP4 |
| `mp4-muxer.js` | Open-source library (MIT) that writes the MP4 file |

## Licences

The open-source parts and their licences are listed in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

Text and facts from Wikipedia are under the licence CC BY-SA 4.0. Mention Wikipedia when you publish a video made from them.
