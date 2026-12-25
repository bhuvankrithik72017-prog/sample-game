# Fjord Commutator

A single-screen HTML5 canvas game starter with a glacier-themed animated background.

## Run locally

Open `index.html` in a browser, or start a local server from this directory:

```sh
python3 -m http.server
```

Then visit `http://localhost:8000`.

## Controls

- Click a brush indicator or press **Q/E** to flip the left/right brush; press **Space** to flip both.
- Press **A/Left/Down** to slow the rotor and **D/Right/Up** to speed it up.
- Hold **Shift** to dash: rotor speed temporarily increases by 1.75× (up to 6 rad/s), and fjord motion speeds up. Release Shift or deplete either cell to end the dash.
- Press **R** to restart with the initial rotor speed and brush alignment.

## Batteries

The HUD tracks two independent battery cells. Dashing or rotor speeds above 2.7 rad/s drain them (Cell A at 10%/s and Cell B at 8%/s); at or below that threshold they recover slowly (2%/s and 2.5%/s). Restarting the level restores both to full.

## Alignment feedback

Correct alignment glows green and drives animated current indicators. Misaligned contacts produce red sparks. Flipping a brush plays a rising tone for success or a descending tone for an incorrect alignment; audio starts after the first user interaction.
