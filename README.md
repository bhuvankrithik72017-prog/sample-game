# Fjord Commutator

A single-screen HTML5 canvas game starter with a glacier-themed animated background.

## Run locally

Open `index.html` in a modern browser, or start a local server from this directory. No packages or build step are required:

```sh
python3 -m http.server
```

Then visit `http://localhost:8000`.

Start the expedition from the main menu. Choose **Select Level** to replay an unlocked route, or open **Instructions** for the field guide. Audio is synthesized in the browser and can be muted from the menu; start the game or enable audio to satisfy browser audio-activation rules.

## Controls

- Click a brush indicator or press **Q/E** to flip the left/right brush; press **Space** to flip both.
- Press **A/Left/Down** to slow the rotor and **D/Right/Up** to speed it up.
- Move the mouse horizontally to steer the boat between icebergs.
- In Level 2, **Q/E** control Lane 1, **U/O** control Lane 2, and **Space** flips all four brushes.
- Hold **Shift** to dash: rotor speed temporarily increases by 1.75× (up to 6 rad/s), and fjord motion speeds up. Release Shift or deplete either cell to end the dash.
- Use **Pause** or **Escape** to pause/resume; the gameplay timer and simulation stop while paused.
- Use the **Restart** button or press **R** to restart the current level, including the Level 1 tutorial.
- Use **Menu** to return to the main menu without losing the current run; choose **Resume Expedition** to continue.

## Level 1 tutorial

The guided tutorial introduces the single commutator, rotor rotation, brush alignment, and maintaining direct current before releasing the player into the fjord. Complete each prompt with **Continue**, or choose **Skip** to start the level immediately. A single slow iceberg appears during the obstacle lesson; normal calving and its difficulty ramp begin after the tutorial. Dashing is unavailable until the tutorial ends.

## Level 1 completion

Accumulate 45 seconds of flowing current to reach the target and win. Progress pauses while current is interrupted; restore alignment within 3 seconds or the level ends in defeat. Colliding with an iceberg during play also causes immediate defeat. Victory and defeat screens offer a level restart or return to the main menu. Level 2 becomes selectable after a Level 1 victory.

The HUD timer tracks elapsed gameplay time, excluding the tutorial and any paused time.

## Level 2 split lanes

Level 2 unlocks after a Level 1 victory. The fjord splits into left and right channels, each with an independent commutator. At the default rotor setting, Lane 1 rotates 35% faster than Level 1 and Lane 2 rotates 60% faster; speed controls affect both systems. Brush contact windows are tighter, and progress advances only while both lanes maintain direct current. Restore all interrupted circuits within 3 seconds and avoid the lane-specific calving icebergs. Press **Q/E** for Lane 1 brushes and **U/O** for Lane 2; **Space** flips all four brushes.

## Batteries

The HUD tracks two independent battery cells. Dashing or rotor speeds above 2.7 rad/s drain them (Cell A at 10%/s and Cell B at 8%/s); at or below that threshold they recover slowly (2%/s and 2.5%/s). During high load, Level 2 drains 40% faster and recharges at 60% of the normal rate. Restarting the level restores both to full.

## Icebergs

Icebergs periodically calve from either glacier edge, with a brief fracture effect, then drift into the channel. Level 1 difficulty ramps over 90 seconds: spawn intervals shorten from 3 seconds to 1.5 seconds. Level 2 starts at 2.1 seconds, ramps down to 0.85 seconds, and increases the active-obstacle limit from 6–9 to 10–15. Icebergs grow and move faster as difficulty rises. Restarting the level resets the ramp. Icebergs collide with the mouse-steered boat; an impact removes 18% from Cell A and 15% from Cell B, slows the rotor by 45% for 1.4 seconds, and triggers an impact animation.

## Alignment feedback

Correct alignment glows green and drives animated current indicators. Misaligned contacts produce red sparks. Flipping a brush plays a rising tone for success or a descending tone for an incorrect alignment; audio starts after the first user interaction.
