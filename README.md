[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

# Toaster Teardown

Take apart an everyday toaster piece by piece. Lift off the shell, take out the carriage, slide out the crumb tray. Pick any part to read what it is, what it does, and why it matters. Curated notes keep the facts true; a Pollinations text model explains them when you ask a question.

Built for [Pollinations quest #24040](https://github.com/pollinations/pollinations/issues/24040).

## Live

https://rekty.github.io/toaster-teardown/

## How it works

- The toaster is a hand-drawn SVG schematic. Parts are real components of a pop-up toaster: outer case, bread slots, bread guides, carriage, lever and latch, mica heating elements with nichrome wire, pop-up spring, bimetal strip, darkness dial, and crumb tray.
- Every part has a short curated note (what it is, what it does, why it matters). The notes are stored in the app and do not depend on model output.
- **Ask the teardown guide** sends the question and all curated notes to `openai/gpt-5.4-nano` on Pollinations. It is a quest-credit model, not paid-only. The guide is told to answer from the notes only and to say when a question is not covered.
- Visitors sign in with the [Pollinations Connect](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md) drop-in (`@pollinations/ui` `connect.js`) and pay from their own balance. The app never asks for or stores an API key.
- Nothing about the visitor is stored: no account, question history or selections. The page runs entirely in the browser with GitHub Pages as the only host and Pollinations as the only backend.

## Run locally

Static files. Serve the folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Files

```
index.html   layout and the toaster SVG schematic
app.js       curated notes, stage flow, guide call
style.css    responsive visual design
```
