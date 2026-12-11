# HIIT Timer

Voice-guided workout timer for phone, tablet and desktop. Installable (PWA), works offline, no build step.

- **Four training styles:** HIIT, Warm-Up, Boxing, Weight Training — each with ready-made plans.
- **Smart timer:** get-ready countdown, work/rest phases, tick-tock, last-5-seconds count, "Start!", halfway and 10-second calls.
- **Animated guide:** shows the exercise you are doing and previews the next one during rest.
- **Coach voice:** recorded clips (ElevenLabs, voice "Coach Cap") announce every exercise and explain how to do it.
- **Fully editable:** change work time, reps, sets, rest and weight per exercise; reorder, add or remove exercises; create your own plans. Everything is saved on the device.

## Run locally

```bash
python3 -m http.server 5179
```

Then open http://127.0.0.1:5179

## Files

| Path | What it holds |
| --- | --- |
| `js/data.js` | Exercise library (text, muscles, coaching script) and the default plans |
| `js/figure.js` | The animated figure and one animation per exercise |
| `js/audio.js` | Ticks, beeps and the voice queue |
| `js/app.js` | Screens, plan editing and the workout timer |
| `audio/voice/` | Recorded voice clips; `js/voice-manifest.js` lists them |

## Adding an exercise

1. Add an entry to `EXERCISES` in `js/data.js` (and an animation in `js/figure.js`, or reuse an existing one).
2. Optional: add `audio/voice/name-<id>.mp3` and `audio/voice/desc-<id>.mp3`, and list both keys in `js/voice-manifest.js`.
   Without recordings the app speaks the text with the device's built-in voice.
