# AGENTS.md

Guidance for AI coding agents (Claude Code first) working in this repository.

## What this is

A personal site that is a 3D room. The visitor switches between camera shots, hovers over
things to see what they are, puts a VHS tape into a VCR to play it on a TV, and hears the room.
It is built with Vite and three.js, as plain JavaScript modules, and ships as static files.

The idea comes from Felix Rieseberg (see [`CREDITS.md`](CREDITS.md)). The goal of this
repository, in the owner's words: understand how such a room is made, and build one "on my
own, with my assets, my signature, my sounds, my interaction".

## Invariants

These ten hold on every commit. A change that needs to break one changes this list first, in
its own pull request, and only the owner approves that. `just check` tests what a script can
test (`scripts/check.mjs`); the rest is on the reviewer.

1. **Every asset is the owner's own, or credited.** Models, textures, sounds, fonts and text
   in `public/` and `src/` are made by the owner, or come from a source whose licence allows
   it, with a row in [`CREDITS.md`](CREDITS.md) in the same commit. Nothing is copied from the
   reference room: not its code, its models, its sounds or its words. Assets ship with the
   site and load from `public/`; nothing is hotlinked from another host. There are two
   exceptions. The first is Spotify's Embed player for the owner's playlist (`config.playlist`): an iframe from
   `open.spotify.com/embed/`, made only after the visitor clicks for it, with the playlist's
   artists credited in `CREDITS.md` and on screen beside it. Nothing else of Spotify's loads,
   not its iFrame API script (the owner, 9 November 2026); the room reads the `playback_update`
   messages its player posts, to show what plays (the owner, 10 November 2026). The second is
   the live view of Copacabana behind the window (`config.outside.live`): YouTube's
   privacy-enhanced embed (`www.youtube-nocookie.com/embed/`), muted, made only after the visitor
   clicks for it (`src/live.js`), with its channel credited in `CREDITS.md` and on screen beside
   its button (the owner, 10 November 2026).
2. **The idea is credited to Felix Rieseberg, by name, in text only.** `README.md` and
   `CREDITS.md` name him as the origin of the idea, and the room says so on screen, from
   `config.credits`: the card of the credits button, the plate on the wall, and the credits of
   the LOFI page. No file links to his site, his repositories or his issues, and no issue or
   pull request here links them either; the one address in the credits is this repository's
   `CREDITS.md`.
3. **`src/config.js` is the one file that makes the room someone's.** The signature (name,
   tagline, links), the camera shots, the tapes, the hotspots and the sounds are declared
   there. No other file hardcodes a name, a link, a label or a sound path. The signature is
   rendered as text (`src/signature.js`), never through `innerHTML`.
4. **Cameras are named shots, and the visitor is never lost.** Every view is a shot in
   `config.shots` or a Blender camera named `shot_*`, reachable from its button and its number
   key (1 to 9, and 0 for the tenth; at most ten shots, the owner, 6 November 2026). `Esc`
   always returns to `startShot`. Moves between shots are eased; there is
   no free orbit that can leave the room.
5. **Whatever can be clicked says so on hover.** Every interactive object is registered
   through `src/interact.js`: it shows a label and a glow on hover, and does one thing on
   click. A hotspot action is one of `shot`, `link`, `sfx`, `toggleLamp`, `toggleRadio`,
   `playlist` (opens the Spotify player of invariant 1), `door` (the lock's keypad, `src/lock.js`;
   the open door shuts on a click), `cat` (Nash stops, looks at you and meows), `credits` (opens
   the credits card of invariant 2), `splash` (bursts the water balloon over the aquarium,
   `src/splash.js`), `simulate` (the universe simulator tunes its next world, `src/simulator.js`), or `benchmark` (the full-screen benchmark chart, `src/benchmark.js`); a new action is added to `src/app.js` and to the check
   together. The VCR's keys are not hotspots: each key of `config.deck.keys` does one of `eject`,
   `rew`, `play`, `ff`, `stop`, `rec` (`src/app.js`), says so on hover, and has the same letter on
   the keyboard; a new one is added to `src/app.js` and to the check together.
6. **A tape is a module with the tape contract.** Each tape is one file in `src/tapes/`,
   loaded lazily through `config.tapes`, with a unique `id`, a label, a colour and a mesh
   named `tape_<id>`. It exports `default { mount, frame, input?, stop? }` and draws only on
   the TV canvas it is given. `stop` releases everything the tape made (timers, audio nodes,
   listeners), so ejecting it leaves the room as it was. `mount` also gets `tape`, its entry in
   `config.tapes`; `input` gets `{ type, x, y }` with `type` `click`, or `rew` / `ff` from the
   deck's keys with no place, and a tape acts only on the types it knows. The three index tapes
   are one module, `src/tapes/index.js`.
7. **Sound starts only after the visitor asks, and never breaks the room.** Nothing plays
   before the click on "enter the room". The sound button mutes and unmutes everything,
   tapes included (they play through `audio.bus()`). The Spotify player plays its own sound,
   out of the room's reach, so it opens only on a click, the room's radio pauses while it is
   open, and the sound button off or `Esc` closes it and removes its iframe. The live window
   plays muted. Every sound in config has a synthesized
   `fallback`, so a missing or broken file is never an error. Loop beds are normalized to
   about -18 LUFS (`just audio`).
8. **The room always opens, on any device.** Without `room.glb` the placeholder room is
   built. Without WebGL, or with `?static`, the visitor gets the signature and the links as a
   plain page (`src/main.js`). With `prefers-reduced-motion` the camera cuts between shots and
   does not drift. The site works at phone width, and a tap does what a hover and a click do.
9. **The room stays light.** `room.glb` is at most 10 MB (bake the lighting, compress with
   Draco or meshopt), a sound at most 4 MB (`.mp3` or `.ogg`, no `.wav`), an image at most
   2 MB, and `public/` at most 25 MB. The radio's tracks (`public/audio/radio/`) do not count
   toward those 25 MB: they have their own 100 MB, each still at most 4 MB (the owner,
   6 November 2026). Keep draw calls under 100 and the frame rate smooth on a laptop; lighting
   is baked into textures and only meshes named `*_live` are lit in real time.
10. **One way to work: the justfile, on macOS or Nix.** Every task is a `just` recipe that
    runs the same with Node 20 or newer on macOS (Homebrew) and in `nix develop`
    ([`flake.nix`](flake.nix)). Dependencies are pinned in `package-lock.json` and installed
    with `npm ci`; nothing is installed globally. `just check` passes before every pull
    request, and the pull request says what it did not check (for example, how it looks in a
    real browser).

## Commands

| Command | What it does |
|---|---|
| `just` | lists the recipes |
| `just doctor` | checks Node, npm and ffmpeg |
| `just setup` | `npm ci` |
| `just dev` | the room at http://localhost:5173 |
| `just build` | the static site in `dist/` |
| `just preview` | serves `dist/` |
| `just check` | `scripts/check.mjs` (the invariants), then a build, then `scripts/budget.mjs` (the load budget) |
| `just load-budget [--write]` | what loads before the room shows, counted from the build against `scripts/budget.json`: code, fonts, the small colours, the first frame's pictures, requests; that the page preloads them, that maplibre and the chart's worker are not in the start, that the `.br` and `.gz` copies exist; `--write` sets today's numbers as the limits, with 8 % of room (`scripts/budget.mjs`) |
| `just record` | stills of every shot (and `shot-splash.jpg`, the water balloon just burst) and a video of the four walls by night, each 5 s or more, navigating and clicking (`room.mp4`, and `room.webp` for the READMEs), into `docs/record/`; on the GPU on macOS, in software at 960×540 elsewhere |
| `just stills` | only the stills, into `docs/record/` (fast; use it while working) |
| `just record-splash` | only `splash.mp4`, a clip of the water balloon's burst over the aquarium: at real speed from the sea shot, then from close by, four times slower, into `docs/record/` |
| `just record-grid` | only the ▲ grid's stills (the map, its temperature, each of its views) and `grid-views.mp4`, a clip that clicks each view, into `docs/record/` |
| `just peek [--shot <name>] [--from x,y,z --to x,y,z] [--all] [--day] [--lite] [--calls] [--phone] [--click <name> --at <seconds,…>] [--still] [--strict]` | one still of the room from a shot or from any camera (`--phone`: a touch screen at ratio 2, for the HUD at phone width), served from the source with no build, with the draw calls of the room's own pass and of all passes, the triangles and the textures; `--all` renders every shot in one visit, `--calls` lists what the draw calls are made of, `--click balloon --at 0.1,0.4,1` clicks a thing and takes a still at each time after it (`--out` then ends in `.jpg`), `--still` is a visitor who asked for reduced motion, `--strict` draws as a GPU that answers `pow()` of a negative number with "not a number" (Direct3D, Metal; the software renderer here forgives it) and fails when a pixel of the frame is not a number (`scripts/peek.mjs`) |
| `just models [names] [--list]` | the furniture and props of `scripts/models.json` from Poly Haven (CC0) into `public/models/`: each fetched, cut to the parts the room uses, its mesh thinned, its textures re-encoded as WebP, packed with meshopt, as `<name>.glb` for the laptop's look and `<name>.lite.glb` for the phone's; the photographed surfaces into `public/textures/pbr/`; and their rows in `CREDITS.md` (`scripts/models.mjs`) |
| `just light [day\|night] [shots]` | the mean brightness and the share of pixels burnt to white of every shot, by night and by day; fails above 1 % (`scripts/light.mjs`) |
| `just grid [--offline]` | the ▲ grid view's files in `public/grid/`: the coast's triangle mesh (Natural Earth, Delaunay) and 24 h of GFS wind with the sea it raises, and the sea's temperature from Copernicus Marine (OSTIA) (`scripts/grid.mjs`) |
| `just blow-light [files]` | whether the light of a video or a still is under control: fails when a frame has more than 0.25 % of its area near white (above 230) or 1 % glowing (above 200), thin text left out (`scripts/blow_light.sh`); `just record` runs it on `room.mp4` (the owner, 7 November 2026) |
| `just fish` | the aquarium's fish, Microsoft's Barramundi from the Khronos glTF sample assets (CC0), pinned to a commit, as `public/models/fish.glb` and `fish.lite.glb` (`scripts/fish.mjs`) |
| `just cat [--act <thing>] [--secs n] [--every n] [--poses a,b] [--close] [--click s] [--day] [--lite] [--still] [--ao] [--video f.mp4] [--check secs]` | Nash watched by a camera that follows him: stills, a contact sheet, a clip, or his life run undrawn and checked against the room's voxels (`scripts/catwatch.mjs`) |
| `just mobile [--device phone\|laptop] [--url <site>] [--dist <dir>] [--load] [--net 4g\|slow4g] [--runs <n>] [--host today\|proposed] [--again] [--budget] [--bytes] [--json <file>]` | bytes and requests before the room shows, when its code and its first pictures arrived, first frame, every model in; `--load` skips the frame timing, `--net` a line's speed, `--runs` the spread, `--host` the host as nix-os has it or as the room asks, `--again` a second visit, `--budget` fails over `scripts/budget.json`; served by `scripts/serve.mjs`; and what the room costs a phone (390×844, ratio 3, touch, CPU 4× slower) and a laptop: the look (`lite` or `full`) and the files (`lite` or `full`), bytes before it shows (`--bytes` lists the biggest), time to show, pixels drawn, ms a frame (`scripts/mobile.mjs`); compare builds, in software here |
| `just audio <file> <name>` | normalizes a sound into `public/audio/<name>.mp3` |
| `just lofi [names]` | renders the radio's lofi pieces, written in Csound (`music/`), into `public/audio/radio/` (`scripts/lofi.sh`); it needs csound and the FluidR3 GM soundfont at `ROOM_SF2`, both in `nix develop` |
| `just listeners` | the radio's live listeners count on :8787, and the door's email gate (`POST /live/door`, kept in `DOOR_FILE`); `just dev` passes `/live/` to it |
| `just compose [samples]` | makes the ambience, the VCR sounds and the piabrota tape from the field recordings in `samples/` (`scripts/compose.mjs`, `CREDITS.md`) |

On Nix, `nix develop` (or `direnv allow`, with `.envrc`) gives Node 22, just, ffmpeg, and
csound with the soundfont of `just lofi`. On macOS without Nix, `brew install node just ffmpeg`
(and `csound`, with `ROOM_SF2` set to a copy of `FluidR3_GM.sf2`, for `just lofi` only).

## Files

| File | Job |
|---|---|
| `src/config.js` | the signature, the words of the buttons (`ui`), theme, the apartment's colours (`shell`: paint, wood, cloth, the rug, and `wear`, the marks of the years: their colours, and `amount`, 0 for a flat just painted), the words on the things someone left about (`lived`: the newspaper, the magazines, the calendar, the record sleeves, the stereo's and the air conditioner's makes), the furniture's files (`models`), shots, tapes (each with its `account`, its `spine` and its `sleeve`), their piles (`stack`), the video recorder's face (`deck`) with its keys (`keys`: what each does, its word, its letter, its hover card) and everything the deck and the TV say (`words`), the catalogue of the GitHub accounts (`catalogue`: each account's colours and the repositories its index tape lists, and the index's words), the rain, the radio's stations, the playlist (`playlist`: the ♫ button, the mixtape and Spotify's player, with its artists), the views from the window by day and by night, and the room's content: projects, bots, tyler-durden-bot's square board above the bookshelf (`wip`: its logo, its red bulbs), people, works with a DOI, the papers on aiXiv beside them (`papers`: each with its aiXiv number), the ten ebooks of "how I read" under them (`reads`: each book's colours and its Leanpub page), the books of the owner's Goodreads on the top shelf (`goodreads`: each book's shelf there and a plain colour), the CV, the contact (the fax, named by its address), the newsletter on Substack that the door's email subscribes to (`newsletter`, `door.gate`), the closed-source file, the door and its lock (`door`: the clues, a code counted from the lists), Nash the black cat (`cat`: his size and coat, his eyes, the places he likes and sleeps on, the open floor he keeps to on a phone, what he looks at, his habits, his sleep, his gait and what he can jump), the screen guard (`guard`), your feet, the universe simulator (`simulator`: its worlds, each with a name, a line and three colours, the words on its enamel, the microphone, the chart, and `homage`, the series it remembers), the water balloon over the aquarium (`sea.balloon`: its words, colours, size, height and place over the water, drops, shutter and speed), ▲ grid (its domain, presets, files, flow and words), the credits (`credits`: the button's word, the idea's line with the name, the short list of sources, each with what, who and licence, the address of the full list, the plate's words), hotspots, and `reading`, the words of the LOFI page (invariant 3) |
| `src/main.js` | entry: WebGL check, the LOFI/HIFI toggle, loads the room the first time HIFI shows (invariant 8); on `config.grid.host` (grid.piabrota.art) or with `?grid` the room opens on the ▲ grid map, and Esc steps into the room |
| `src/quality.js` | the two looks, `full` and `lite` (phones, tablets, weak machines): pixel ratio, frames a second, passes, shadow maps, anisotropy, dust; `?lite`, `?full`; and the files sized to the device (`files`): the small ones on a phone, a screen with a short side under 1000 device pixels or a 2G or 3G line; `?small`, `?large` |
| `src/guard.js` | the screen guard: black on PrintScreen and while the window is away, no selection or context menu in the room, a blank print; off under `?record` and in a scripted browser |
| `src/cat.js` | Nash's life: no route, a seeded random life (wander to a spot a random step away, visit the places he likes, look, sniff, sit, wash, stretch, loaf, sleep when he has been up long enough, wake, stretch and yawn); a walk on planted feet with the stride tied to the speed, a trot, leaps as parabolas under gravity within `config.cat.jump`; a click stops or wakes him; under reduced motion he sleeps on `config.cat.still`; with no map (phones) he keeps to `config.cat.roam` |
| `src/catbody.js` | Nash's body, built in code: one skinned mesh (33 bones, about 2800 triangles, 1400 on the phone's look) solved each frame from a pose of some thirty numbers, a fur material with a sheen at the coat's edge, eyes drawn by a shader (a slit by day, round by night), a blot of shadow; three draw calls |
| `src/catnav.js` | where Nash can go, read once from the room's triangles on the full look: the floor cells something stands on, the floor's height, the filled voxels; A* paths pulled straight, and leaps tried against the room; `box`, the floor's extent; leaps are timed and limited in `src/cat.js` |
| `src/lock.js` | the door's lock: an email first (`config.door.gate`, posted to the room's own server; the form says it subscribes the visitor to the owner's newsletter, whose subscribe page then opens in a new tab with the address filled in, for the visitor to confirm), then a keypad with the clues of `config.door.lock`; the right code opens the door |
| `src/lofi.js` | the LOFI view, a page to read: home, about, work, posts, online, subscribe, credits, from `config.reading`, `config.credits` and `posts/`, on hash routes (`#/posts/<slug>`); the credits also close the home page |
| `src/markdown.js` | reads a post: front matter, then Markdown into DOM nodes with `textContent`, never `innerHTML` |
| `posts/*.md` | the posts of LOFI, one file each, `YYYY-MM-DD-slug.md`, with `title`, `date` and `summary` (the check asks) |
| `scripts/feed.mjs` | the posts' RSS feed, `feed.xml` in the build (and in `just dev`) |
| `src/app.js` | wires the room: renderer, shots, tapes, hotspots, the enter gate, the loop |
| `src/room.js` | loads `public/models/room.glb` (meshopt-compressed or not), or builds the placeholder room from config, its static parts merged by material: where each piece of furniture stands and how big it is, in metres (the desk, the television on its riser, the bookcase's shelves); your feet under the camera (`buildBody`); the day and night light sets (the night is made of lamps: the desk lamp, the lamp that hangs from the rose, the TV, the sign), the dust in the window's light, the rain on the glass; `ready`, when the furniture that is files has arrived |
| `src/shell.js` | the shell of an old apartment, at real sizes: plaster walls with the window's opening and its reveal, the cornice and the ceiling rose, the tall skirting, the wooden window of two leaves and a fanlight, the sill board, the curtains on their rod, the drawn rug, the soft shadow under each piece of furniture (`contactShadows`), and `woodBox`, a box with the wood's grain laid in metres along it; colours from `config.shell` |
| `src/furniture.js` | the furniture and props that are files (`config.models`): each is a holder at its place with a plain stand-in, and the model takes the stand-in's place when it arrives, fitted to a size in metres; a large screen loads `<file>.glb`, a phone or a small screen `<file>.lite.glb` (`quality.files`), and the phone's look leaves out what is marked `phone: false`; nothing is fetched before the room is on screen (`start()`, four files at a time), and `load(key)` gives a file that is not furniture (the fish); a missing file leaves the stand-in (invariant 8) |
| `src/vhs.js` | the VHS cassettes, their card sleeves, the two piles, the video recorder and the mixtape, at their real sizes, each one draw call with its own atlas drawn on a canvas from config (`tapes[].spine`, `tapes[].sleeve`, `stack`, `deck`, `playlist.tape`); a cassette leaves its sleeve, flies to the recorder's slot and goes in, and comes back; each with the band of its account; a hovered tape slides out of its pile (`hover`); a cassette at rest in its sleeve is not drawn; the recorder's keys go in (`press`, `keyAt`) and its display shows what the deck does, the tape's name and a counter (`show`) |
| `src/art.js` | the placeholder room's pictures, drawn on canvases from config: frames, the eye sign, the window, photos, spines, the note, record sleeves and the slipbox's two cards, crates, the tape labels in their retro faces, plastic, the keyboard, the VCR's front, typed paper, the folder |
| `src/aquarium.js` | the aquarium: the glass, the sand with the light's ripples, stones, plants that sway, bubbles, the big fish (`config.models.files.fish`, instanced, their bodies swinging in the vertex shader) and a school of small ones, all from the room's clock; a splash frightens the fish, which dart away and drift back (`scare`), and its rings gather the lamp's light on the sand (`ripples`) |
| `src/splash.js` | the water balloon over the aquarium and its burst, simulated in metres and seconds: the rubber that snaps back and the rag it leaves on the string, the water that falls as one body, the crater, the crown that is thrown up, tears and falls back under gravity, its drops (gravity and the air's drag), the jet, the bubbles, the wet spots, and the rings on the surface (Cauchy and Poisson's deep-water waves, mirrored at the glass, and the tank's own slow swing) that the buoys ride and that the water's outflow pushes aside; one pool of quads for every drop, bubble, run and wet spot; on the laptop's look the water is a lens that bends a half-size picture of the room, drawn once more each frame while the splash lasts (`grab`); seeded, so `just record` films the same splash; `README.md`, "The water balloon", has the physics, and what is computed and what is fitted |
| `src/lived.js` | what makes the room lived in and old, in metres: the things someone left about (a standing lamp whose shade `stand_shade` glows by night, a pedestal fan, a coat rack, sandals, a door mat, a window air conditioner, a calendar, a switch, sockets and cords, a power strip, a waste basket, magazines, a mug, newspapers, a receiver, a turntable and speakers, record sleeves, a pile of books), drawn on one atlas and merged into the static parts, one draw call; and the marks of the years (damp, cracks, the rectangle where a picture hung, rust, grime, scuffs, the floor's worn paths, the soft shadow under each new thing), one mesh of flat lit pieces on a second atlas with alpha, named `marks`; the phone's look leaves out the wide marks; words from `config.lived`, colours from `config.shell.wear` |
| `src/simulator.js` | the universe simulator against the left wall, between the sofa and the armchair, in the sight of the overview and the fabric shots (`at` is its place on a wall, `turn` the way it faces), an homage to The Midnight Gospel (`config.simulator`): a home-made console, one mesh with an atlas drawn on a canvas, with a glass port in which a world turns (a fragment shader, from the room's clock; a click tunes the next world); the microphone on its top and the headphones on its side; the chart of its worlds on the wall, which names the series and links to its page; four draw calls, still under reduced motion, cheaper on the phone's look |
| `src/props.js` | the other walls: the marola wall, painted with blue stripes from corner to corner, the aquarium on a sideboard with marola-dev's buoys on its surface, the water balloon hung over it (`src/splash.js`), the ouroboric-dev crate belt, the slipbox (a crate of records, two side by side in front) |
| `src/outside.js` | Rio behind the window, in layers at their own distances: the night and day photographs of `config.outside`, the night's lights twinkling, trees in front; a drawn view when the night file is missing |
| `src/textures.js` | wood grain, floor planks and plaster, drawn on canvases |
| `src/post.js` | post-processing: MSAA HDR buffer, ambient occlusion (GTAO, off under `?record`), hover outline, bloom with a threshold for the night and one for the day (`setDay`), tone mapping (AgX, set in `src/app.js`), film grade; steps quality down when frames run long; `before(fn)` runs a function ahead of each frame's passes (the splash's picture of the room), and `skipAO(obj)` keeps a mesh shaped in its vertex shader out of the occlusion pass |
| `src/cameras.js` | named shots and the moves between them: quintic curves that keep the velocity when a new shot is picked mid-move, arcs, slerped turns, per-shot `fov`, damped parallax; `shot_*` cameras from the GLB |
| `src/interact.js` | raycast hover and click against the whole room (walls hide what is behind them), label cards with a hint, glow; a label may depend on the place hit (the VCR's keys), `onHover` when the pointer comes and goes |
| `src/grid.js` | ▲ grid, the tenth view: the chart on the right wall, and the MapLibre map that opens over the room when its shot lands, the mesh drawn by a custom WebGL layer, coloured by the sea's height or its temperature, particles flowing where the waves travel, the hours played by the room's clock, and the presets: a row of buttons (`config.grid.presets`) that fit the map to Brasil, Rio de Janeiro, Bahia or Salvador |
| `src/tv.js` | the TV canvas and the tape contract; the CRT glass (bulge, corners, phosphor stripes) over it; how bright the picture is, for the TV's light; the tape's entry passed to `mount`, the deck's `rew` and `ff` passed to `input` (`key`), the blue screen's words from `config.deck.words` |
| `src/tapes/*.js` | one tape each; `index.js` is the three index tapes, one for each GitHub account of `config.catalogue` |
| `src/score.js` | the piabrota tape's score, played live by the tape and rendered by `just compose` |
| `src/live.js` | Copacabana live behind the window: YouTube's muted embed in an iframe under the canvas, made on the click of the window's button and removed on the way back, shown through a plane behind the glass that the canvas leaves clear, and laid on that plane in perspective each frame (invariants 1 and 7) |
| `src/player.js` | the owner's playlist in Spotify's Embed player, over the room: the iframe made on the click and removed on close, the artists beside it, and what plays now (its title and artists, its time, bars that dance), read from the messages the player posts (invariants 1 and 7) |
| `src/radio.js` | piabrota RADIO: the stations of `config.radio`, one track after another through the room's sound, and the live listeners count |
| `src/audio.js` | ambience, one-shot sounds, the tape bus, synthesized fallbacks |
| `src/signature.js` | renders the signature as text |
| `src/creditscard.js` | the credits as text, from `config.credits`: the HUD's credits button and its card (shown on hover, on focus and on a click or a tap; closed by Esc, its ×, or a click outside), and the same nodes for the LOFI page (invariant 2) |
| `src/credits.js` | the credits plate in the room: a brass plate engraved on a canvas, one mesh, with its position, turn and size as parameters; a click on it opens the credits card |
| `src/files.js` | `asset(path)`, the address of a file of `public/` with its hash (`?v=`), and `missing(path)`; from the build's list, plain paths in `just dev` |
| `src/first.js` | the pictures of the first frame (surfaces, the window's photograph, the board's logo), started with the page, the small colours first; one shared image per file |
| `src/gltf.js` | the glTF loader with meshopt, a chunk of its own |
| `src/chart.js`, `src/chart.worker.js` | the grid chart's mesh stroke, and the worker that draws it off the main thread |
| `vite.config.js` | the hashes of `public/`, the preloads in the page's head, the `.br` and `.gz` copies |
| `scripts/serve.mjs` | a static server that serves a build as the host does (`today`, `proposed`) |
| `scripts/budget.mjs`, `scripts/budget.json` | what `just load-budget` counts, and its limits |
| `scripts/hold.mjs` | for peek, record and light: no frame runs before the first step, so two runs give the same pixels |
| `scripts/check.mjs` | what `just check` tests |
| `scripts/record.mjs` | what `just record`, `just record-grid` and `just record-splash` make: the stills and the video for a pull request |
| `scripts/grid.mjs` | what `just grid` makes: `public/grid/` (land, mesh, frames, sst, run); `scripts/blosc.mjs` reads Copernicus Marine's zarr chunks (Blosc, LZ4) |
| `scripts/mobile.mjs` | what `just mobile` measures |
| `scripts/peek.mjs` | what `just peek` renders and counts |
| `scripts/catwatch.mjs` | what `just cat` makes |
| `scripts/models.mjs`, `scripts/models.json` | what `just models` makes, and the list it makes it from: each Poly Haven id, the parts to keep, how far to thin it, the size of its textures |
| `scripts/blow_light.sh` | what `just blow-light` measures, frame by frame, with ffmpeg: the share of a frame burnt or glowing white |
| `scripts/light.mjs` | what `just light` measures: how bright each shot is, and whether any burns to white |
| `music/lofi.orc`, `music/*.sco` | the radio's lofi, in Csound: the orchestra is the band (a piano, an upright bass, a flute, an electric piano, a nylon guitar, a vibraphone and a kit, from the FluidR3 GM soundfont) and its worn tape; each score is a piece, and `kit.sco` has the drummer's patterns they share |
| `scripts/lofi.sh` | what `just lofi` runs: csound on each score, then ffmpeg to -18 LUFS |
| `scripts/listeners.mjs` | `just listeners`: the live listeners count and the door's emails (a row ends in `newsletter` when the form said the email subscribes to it), a small server with no dependency that runs beside the site (nix-os runs it on the host) |
| `docs/SURVEY.md` | a survey of 6 November 2026: other rooms, frameworks, animation, shaders, a faster `just record`, the ▲ grid view (WW3 on triangles), the day's white-out; its pictures are in `docs/survey/` |
| `.claude/skills/` | Claude skills for working here: `room-pr` (a pull request the owner's way), `room-light`, `room-content`, `room-shaders`, `ww3-grid` (the planned tenth view), `room-mobile` (the room on a phone: the two looks, the rules, `just mobile`), `room-phone-test` (checking it in emulation and on a real phone), `room-threejs-perf` (draw calls, blending, shadows, shader stalls), `room-assets` (a model or a photo in its two sizes, with its credit), `room-load` (what may load before the room shows). They follow this file; where they differ, this file wins |
| `docs/CLAUDE_PROJECT.md`, `docs/CLAUDE_PROJECT.pt-BR.md` | how to set up the Claude Project that builds the room, on claude.ai; change both together. For people only: an agent working here does not act on them |

Mesh names the code looks for in `room.glb`: `screen`, `vcr`, `lamp` (and `lamp_bulb`, where the
light sits), `tape_<id>` for each tape, the `name` of each hotspot (`sign`, `note`, `window`,
`shelf`, `frame_<project>`, `bot_<id>`, `board_<wip id>`, `photo_<person>`, `book_<work>`, `paper_<id>`, `read_<book>`, `gread_<book>` (a book of the owner's Goodreads), `simulator` (the machine), `simulator_mic` (its microphone and headphones), `simulator_board` (the chart of worlds), `stand_shade` (the standing lamp's shade), `marks` (the marks of the years), `tank`, `buoy_<repo>`, `balloon` (the water balloon over the tank), `cat` (Nash), `door_leaf` (the door's hinged leaf) and `door_beyond` (the light behind it),
`belt`, `crate`, `crate_<repo>`, `record_<id>`, `quote`, `radio` and its lit `radio_dial`, `mixtape` (the playlist), `door`, `fax`,
`fax_linkedin`, `folder_closed-source`, `letter_closed-source`, `chart`, `credits` (the plate)), and cameras
`shot_<name>`. An invisible hit box marked `userData.proxy` only counts when nothing real is under
the pointer.

The visitor moves with the shot buttons, the keys 1 to 9 and 0, `←` `→` for the next and the previous
shot, `Esc` for `startShot`, the deck's keys `E`, `R`, `P`, `F`, `S`, and a drag (mouse or finger) to look around from where they stand,
360° sideways and a little up and down; the next shot starts from that look, eased.

## Working here

- Read `src/config.js` first; most changes start and end there.
- A new tape: copy `src/tapes/hello.js`, add it to `config.tapes` with a `text` line for LOFI, add a `tape_<id>` mesh (the
  placeholder room makes one for each tape by itself), run `just check`.
- A new sound: `just audio recording.wav <name>`, then add it to `config.ambience` or
  `config.sfx` with a `fallback`.
- A new post: a Markdown file in `posts/`, named `YYYY-MM-DD-slug.md`, with `title`, `date` and
  `summary` in its front matter. LOFI lists it, newest first, and `feed.xml` carries it.
- A new radio track is written for the room: a score in
  `music/<name>.sco` for the band of `music/lofi.orc`, rendered by `just lofi <name>`. Add it
  to a station's `tracks` in `config.radio` with `fallback: 'lofi'`, and a row to `CREDITS.md`
  (the check asks). A new station is one more entry in `config.radio.stations`; with one
  station its row of buttons is hidden.
- The room is made to be forked: a word, a list, a track or a picture that makes it someone's goes
  in `src/config.js`, never in the code.
- A new model: export from Blender as glTF binary to `public/models/room.glb`, with the mesh
  names above. Check the size before you commit it.
- A new piece of furniture or a prop: add its Poly Haven id to `scripts/models.json`, run
  `just models <id>` (it writes the two files and the row in `CREDITS.md`), name the file in
  `config.models.files`, and place it in `src/room.js` with `F.place(key, g, { at, rot, fit })`,
  with its real size in metres. Look at it with `just peek`. Only CC0 models; a small prop is
  `phone: false`.
- Every pull request that changes the site carries at least three screenshots of the room and
  a video of about 15 seconds of navigating and clicking on things (the owner, 5 November 2026).
  `just record` makes both in `docs/record/` (headless Chrome, stepped at a fixed 1/30 s per
  frame, so the video shows the motion a visitor sees); commit them and show them in the pull
  request.
- After a change you cannot see from the terminal (look, motion, sound), say so in the pull
  request, or check it in a headless browser and attach a screenshot.
- Every pull request that changes the site adds its prompt to the replay in `README.md` and
  `README.pt-BR.md`: a row in the table (prompt time in UTC, the pull request and what it did,
  how long it took) and the prompt as typed, in a `text` block (the owner, 6 November 2026).
- A file of `public/` is loaded through `asset()` (`src/files.js`), never by a bare path, and
  shaders are compiled only through `post.compile()` (`src/post.js`); the check asks for both.
  What loads before the room shows has a budget (`scripts/budget.json`); `just check` fails over it.
- Work on a branch and open a pull request; do not push to `main`.
