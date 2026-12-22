# PROMPT

## How this was built

- Model: Claude Opus 5.6 in Claude Code (desktop app), 2026-12-22, in one session.
- Steps:
  1. A study of two game clips the user shared from X: a first-person ski run and a jet ski game.
  2. A plan, then a build written from scratch in its own folder, with no code reused from other projects.
  3. Pictures and 3D models generated through Higgsfield for the things code draws badly: the rider, the
     bike, the arm, the chalet, and the rock, tree, branch and crowd pictures. Everything else is code.
  4. Testing with an autopilot that rides the full course, scripted key presses, frame timing and sound
     level checks.
  5. A gameplay clip recorded frame by frame from one clean autopilot run.

## The original prompts (the user's words)

The first prompt linked the two X posts (the links are left out here):

> let's create a game like this in the show, but iwant theplayer to be ridinng snow bike like the jet ski one.

> tell me your ideas, and what you need to make the game

> i want you to use the template of the first post i sent you thought

> dont use the existing file in this forward

> use higgsfield if needed

> record a gameplay clip i can post on X

> add sound come on

> and publidh it

> via github

## A prompt that recreates this project

Build a small, complete browser game: a first-person downhill time trial on a snow bike. The player rides
5.3 km and drops about 1,100 m, from a sunlit summit to a village at night, against the clock. It should
look like a photograph of a real mountain, not like a cartoon, and hold 60 frames a second on a laptop with
a decent graphics chip.

**Stack.** Plain ES modules and three.js from a local copy. No build step, no other libraries, no audio
files. A tiny Python server for local use.

**The course.** One line down the mountain as a function of distance, so the terrain, gates, map, autopilot
and rules all read the same data. Eight sections, each with its own light and its own job:

1. Summit Ridge: sun, narrow, both sides drop
2. Powder Bowl: wide and fast, deep snow
3. Glacier Shelf: two real gaps to clear, 38 m and 32 m
4. Avalanche Gully: a slide breaks behind the rider and the gap in metres is on screen
5. Blue Cave: day ends inside glowing ice, and the lights come on
6. Night Forest: headlight, trees close to the line, northern lights
7. Black Lake: almost no grip
8. Lantern Village: chalets, a crowd, a finish arch

Eleven gates give split times. Time of day follows distance.

**The ride.** Fixed 120 Hz steps. Four ground contacts set pitch and roll. Steering has weight, powder
drags, ice slides. Hold and release to jump. In the air the player can backflip, spin, barrel roll or let go
into a superman. A landed trick refills boost, called smoke, and a half-finished one is a crash. Crashes
reset quickly to the last safe spot.

**The view.** Rider's eyes: gloves on the bars, a working dash, skis moving with the suspension. A chase
view on one key and a look back on another. Speed is felt through field of view, blur at the edges, snow
streaks and camera shake, never through a fake number.

**The screen.** Clock and splits top left, speed bottom right, a round contour map and a height profile
bottom left. Short plain words. One wide display face, one text face, snow white, ink and a single yellow.

**Sound.** All made live: a two-stroke engine that follows revs and throttle, snow, ice, wind, landings,
the slide, the crowd. The ice cave echoes. It must hold up on phone speakers, so check the balance there.

**Prove it works.** Write an autopilot that finishes the course under the real rules, a test that plays with
real key presses, and a frame timer. Look at every section in both views before calling it done.
