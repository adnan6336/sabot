# SABOT Low Poly

The tank battle game SABOT in a soft, colourful low-poly world, made to run smoothly on ordinary laptops: eight tanks, eight games on nine battlefields, sci-fi weapons and gadgets, up to 16 players in one battle. Empty seats are filled with bots, and bots are always marked as bots.

## The games

| | |
|---|---|
| **Robot Waves** | All players together (6 seats) against seven waves of robot tanks; every third wave brings a giant |
| **Core Rush** | Steal the glowing core out of the enemy base and bring it home; three cores win |
| **Arms Race** | Everyone alone; every kill gives the next sci-fi weapon, all eight win |
| **Tank Football** | Push, shoot or blast the giant ball into the enemy goal, four against four |
| **Conquest, Team Battle, Free-for-all, Last Tank** | The classic battles |

Glowing crates lie on every battlefield. Pink ones hold a weapon (railgun, plasma balls, seeker rockets, Tesla coil, gravity bomb, EMP pulse), mint ones a gadget (jump jets, force field, cloak, overdrive, nanobots, helper drone). The crates can be switched off when you choose a battle.

New players get a short lesson on the proving ground, and hints that wait for each action in the first battle. **H** explains everything on the display, the crates, the rules of the game and the keys at any time; on the proving ground every weapon and gadget can be tried out there.

## Play now

You need Node.js 20 or newer. Nothing else has to be installed.

    node server.mjs

Then open http://localhost:8080. The window also prints a second address for other people on the same Wi-Fi or network. Use another port with `PORT=3000 node server.mjs` (on Windows: `set PORT=3000 && node server.mjs`).

## Play with friends

- **On claude.ai:** open the page there, choose **Share** and invite your friends by email (in beta on the Pro, Max, Team and Enterprise plans). They sign in to Claude, open the page while you have it open and press **Battle**. No server is needed: one player's browser runs the battle for the others, and if that player leaves, the rest go on in a new battle. Visitors who only have a public link play against bots. Source: https://support.claude.com/en/articles/9547008-share-artifacts
- **Same network:** give them the second address that the server prints.
- **Over the internet, on your own server:** copy `server.mjs` and the `public` folder to any machine with Node 20+ and run the same command. If you put a web server in front of it, let it pass WebSocket connections on `/ws/` and pass on answers under `/hx/` without collecting them first.
- **Over the internet, on Cloudflare:**

      npm install
      npx wrangler login
      npx wrangler deploy

  Cloudflare prints the address of your game. Its free plan counts 100,000 requests a day, and 20 incoming WebSocket messages count as one request. By that rule a full 16-player room can run for a little over two hours a day; the paid plan removes the daily limit. Source: https://developers.cloudflare.com/durable-objects/platform/pricing/

**When a network blocks WebSocket** (some company, school and mobile networks, old proxies, virus scanners), the game notices it by itself and plays the same battle through ordinary web requests. This works with `server.mjs` and on Cloudflare. To try it, add `?net=web` to the address. On Cloudflare such a player counts for up to 36,000 requests an hour instead of about 2,700.

In the garage press **Battle** to join whoever is playing. To play with friends, click the line under that button ("Online, change") and choose **Open a private room**: you get a five-character code and a link to send. Friends open the link or type the code there.

## Controls

| | Keyboard and mouse | Gamepad (Xbox names) |
|---|---|---|
| Drive | W A S D, Space to brake | Left stick, A to brake |
| Aim and fire | Mouse, left button | Right stick, RT |
| Gunner sight, zoom | Right button, wheel | LT, press the left stick |
| Ammunition | 1 2 3 | Y |
| Use the sci-fi item from a crate | F | RB |
| Special ability, smoke, repair | Q, E, R | B, LB, X |
| Artillery (when charged) | G | D-pad up |
| Thermal view (in the sight) | T | D-pad down |
| Look around, mark a target | C, Z | Right stick click, D-pad left |
| Map, scoreboard, radio | M, Tab, V | Scoreboard: View, radio: D-pad right |
| What does what? | H | Menu, then "What does what?" |

Every key can be changed under Settings. Phones and tablets get touch controls.

## If it does not run smoothly

The game measures the computer while the first battle loads, picks one of five levels (Light, Low, Medium, High, Ultra), remembers it, and keeps adjusting the resolution during the battle. If it still stutters:

1. **Settings, Picture, Quality:** choose **Light**.
2. **Graphics acceleration must be on in the browser.** In Chrome and Edge: Settings, System. The game tells you when the browser draws without the graphics card.
3. **Windows laptops with two graphics cards:** Windows Settings, System, Display, Graphics; add your browser and choose **High performance**.
4. **Settings, Picture, Speed report** shows the graphics card, the chosen level and the measured times, ready to copy and send.

## What is in this folder

- `server.mjs`: the game server, ready to run (static files, matchmaking, rooms, WebSocket).
- `public/`: the game itself. Put it on any static host and you get the version against bots. If a host refuses the `.low` and `.hgt` files, run `node pack-web.mjs web` and upload the folder `web` instead.
- `wrangler.jsonc`, `cloudflare/worker.js`: the same server for Cloudflare Workers with Durable Objects. Connected to a Git repository, Cloudflare puts every new version online by itself; that restarts running battles.
- `src/`: all source code in TypeScript. `src/shared` is the battle simulation, used by the browser, the Node server and Cloudflare alike; `src/shared/mesh.ts` carries it between browsers on claude.ai.
- `tools/`: the scripts that made the tanks, grounds, trees, houses, pictures and music.
- `test/`: the browser tests. `test/badnet.mjs` plays through networks that block WebSocket. `test/rounds.mjs` plays several short battles in a row in one room. `test/lesson.mjs` and `test/coach.mjs` play the lesson and the hints of the first battle.

## Change something and build again

    npm install
    npm run build

- Tank numbers (armour, guns, speed, prices): `src/shared/tanks.ts`
- Games and scoring: `src/shared/sim.ts` (list, classic battles), `src/shared/games.ts` (robot waves, core rush, arms race, football)
- Sci-fi weapons and gadgets, crates: `src/shared/tech.ts`; how they look: `src/client/render/tech.ts`
- Lesson, hints of the first battle, help pages: `src/client/game/tutorial.ts`, `src/client/game/coach.ts`, `src/client/ui/help.ts`
- Bots: `src/shared/bots.ts`
- Rewards and levels: `src/client/game/profile.ts`
- Light, sky and colours of each map: `src/client/render/looks.ts`; colours of the ground: `tools/styles.py` (large maps), `tools/grounds.py` (small maps)
- Small battlefields: every wall, block, pit and ramp stands in `tools/plans.py`, the things themselves are modelled in `tools/arenas.py` and `tools/space.py` (moon base, stadium). After a change: `python3 tools/props.py` (only when a model changed), `python3 tools/grounds.py daro`, `node test/top.mjs daro`, `python3 tools/minimap.py daro`. `test/sim/run.sh arena daro 2` lets bots play it and prints sight lines, distances and jams; `python3 tools/heat.py daro` draws where they drove and fell
- Rules that only small maps have (field `small` in the map file): walls hide a tank from everybody who has no line to it, shorter radar, faster return, the side that is behind captures faster: `src/shared/sim.ts`
- Which maps take turns in which game: `src/shared/places.ts`, lists in `src/shared/mapdata.ts`
- Sounds of the sci-fi things: `tools/scifi_sounds.py`
- Look of the menus: `public/game.css`

`tools/` and `test/` still contain the folder paths of the machine they were written on, and the tools also need the raw model and picture files, which are not included because of their size.

## Third-party parts

three.js (MIT), ws (MIT) and the fonts Fredoka and Nunito (SIL Open Font License).
