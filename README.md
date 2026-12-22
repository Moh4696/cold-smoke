# Cold Smoke

**Play it: https://moh4696.github.io/cold-smoke/**

A first-person downhill time trial on a snow bike, in the browser. 5.3 km from a sunlit summit to a
lantern-lit village at night: 11 gates, two big gaps, an avalanche to outrun, an ice cave and a frozen lake.

![Cold Smoke title screen](docs/preview.jpg)

![Four moments from one run: a jump, the avalanche, the ice cave and the village](docs/ride.jpg)

## Controls

| Key | Does |
| --- | --- |
| W or Up | Throttle |
| S or Down | Brake |
| A D or Left Right | Steer |
| Space | Hold, then release to jump |
| Shift | Boost (burns smoke) |
| Q E Z F | In the air: backflip, 360, barrel roll, superman |
| C | Rider view or chase view |
| X | Look back |
| R / M / Esc | Restart / sound / pause |

A gamepad works too, and phones and tablets get on-screen controls. Best played on a computer with a
real graphics card: picture sharpness drops by itself if the frame rate does. Your best time and settings are
saved in your own browser and go nowhere else.

## The run

1. **Summit Ridge**: both sides drop
2. **Powder Bowl**: open it up
3. **Glacier Shelf**: Bergschrund Gap, then Icefall Gap
4. **Avalanche Gully**: outrun it
5. **Blue Cave**: lights on
6. **Night Forest**: watch the trees
7. **Black Lake**: low grip
8. **Lantern Village**: full send to the line

Landing tricks refills your smoke. Landing one half finished puts you in the snow.

## Run it on your own machine

    python3 serve.py

Then open http://localhost:9241. There is no build step and nothing to install.

## What is in here

- `src/course.js` the line down the mountain, sections, gates and jumps
- `src/glsl.js`, `bake.js`, `terrain.js` the mountain and its snow
- `src/world.js` trees, rocks, gates, lanterns, village
- `src/ride.js` how the bike rides, and an autopilot used for testing
- `src/bike.js` cockpit, gloves, rider, village models
- `src/fx.js` powder, tracks, snowfall, avalanche
- `src/audio.js` every sound, made live in code: there are no audio files
- `src/hud.js`, `main.js` screens, rules, cameras

## Credits

- [three.js](https://threejs.org) 0.170 (MIT), in `vendor/`
- Anybody and Sora fonts (SIL Open Font License), in `fonts/`
- The rider, bike, arm and chalet models, and the rock, tree, branch and crowd pictures in `assets/`,
  were generated with AI through Higgsfield
- The code was written by Claude Opus 5.6 in Claude Code. See [PROMPT.md](PROMPT.md)
