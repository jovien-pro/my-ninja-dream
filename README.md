# My Ninja Dream

[**Play in your browser**](https://jovien.fr/) · [Français](LISEZ-MOI.md) · [Run locally](#run-locally) · [Explore the code](#explore-the-code)

**My Ninja Dream** is a fan-made, open-world action RPG set in the world of Naruto. Start as an Academy student in Konoha and work your way up to Hokage, or jump straight into Free Roam as one of **246 playable characters** from Naruto and Boruto.

[![My Ninja Dream title screen overlooking Konoha at sunset](docs/home.jpg)](https://jovien.fr/)

## Three ways to play

### Adventure · The Bell of the Missing

Kaede sends you and Nao across Konoha to deliver three letters. On the bridge, Nao admits he opened another one. It has no address. Just your name.

Name your ninja and choose Wind for quick ranged attacks, Water to pin opponents down or Fire to hit a group. Follow the trail of five bells through **136 quests** with **three possible endings**. Race across rooftops, sneak past patrols, solve shrine puzzles and face the exams that decide your rank.

Pick two teammates from **48 allies**. Bring a healer into a tough fight or pair up with a striker for a combined attack. Between missions, go fishing, make ramen or furnish your home.

### Free Roam

Open the roster to find a character, challenge them or take control of them. Try a sword fight, chain an aerial combo or transform into a tailed beast. Then head out across the water and leave the village behind.

The five great nations share **one continuous map** with **120 locations**, including 59 towns and villages. In this interpretation of the ninja world, Konoha and Suna are 772 km apart. You can cover the distance on foot or open the world atlas with **G** and fast travel.

### Battle

Defend Konoha’s main gate against three waves of attackers. Switch between close combat and ranged techniques to stop enemies before they reach the gate.

## First steps

Play in English or French with a keyboard, touchscreen or gamepad. Switch languages on the title screen. Adventure has three save slots stored in your browser for the site you play on.

| Action | Keyboard |
| --- | --- |
| Move | WASD or ZQSD |
| Jump, double jump or glide | Press Space, press again in the air or hold while falling |
| Talk or enter a building | C or Enter |
| Open the local map or world atlas | M or G |
| Pause and view controls | Esc |

## Run locally

Use Node.js 22.12 or later and a browser with WebGL 2. From the project folder, run

```sh
npm ci
npm run build
```

Open **`Konoha.html`** to play offline. The file includes the game, artwork and animations. No backend is required.

- `npm run dev` starts the local development server.
- `npm run build:web` creates `My-Ninja-Dream-Web.zip` for static hosting. It uses the `zip` and `unzip` commands.

## Explore the code

The game builds its 3D characters and environments in JavaScript with Three.js. No 3D models come from Tripo or Meshy. Motion capture supplies some of the movement, parkour and combat animations.

| Feature | Source |
| --- | --- |
| Game loop and rendering | [Game](src/game.js) · [Renderer](src/renderer.js) |
| Geography and towns | [World coordinates](src/geography.js) · [Village](src/village.js) · [Atlas](src/atlas.js) |
| Characters and movement | [Character models](src/saga/cast/) · [Playable characters](src/playable.js) · [Motion](src/mocap.js) |
| Story and team | [Quest scripts](src/saga/content/) · [Squad](src/saga/monde/squad.js) |
| Combat | [Melee](src/saga/melee/) · [Techniques](src/skillList.js) · [Tailed beasts](src/biju.js) |

## Credits

My Ninja Dream is an unofficial fan project, unaffiliated with the creators or publishers of Naruto and Boruto.

[Three.js](docs/THREE-LICENSE.txt) · [Barlow fonts](src/adventure/Barlow-OFL.txt) · [Motion capture credits](capture/credits.txt) · [Clip sources and licenses](capture/SOURCES.md)
