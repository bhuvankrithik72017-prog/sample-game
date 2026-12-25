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
- Press **R** to restart with the initial rotor speed and brush alignment.

## Alignment feedback

Correct alignment glows green and drives animated current indicators. Misaligned contacts produce red sparks. Flipping a brush plays a rising tone for success or a descending tone for an incorrect alignment; audio starts after the first user interaction.
