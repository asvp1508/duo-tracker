# "hey Duo" and "hey Krishna" listener

- `sound.onnx`, `speech.onnx`: the mel spectrogram and Google's speech embedding, as packaged by openWakeWord v0.5.1 (Apache 2.0).
- `names-2.onnx`: our own small networks on top, giving two numbers: hey Duo, hey Krishna. Trained on computer-made voices (Piper LibriTTS-R, L2-ARCTIC, Hindi, Nepali and Malayalam voices, VCTK, Kokoro) saying the two names and phrases close to them, plus Google's Speech Commands recordings (CC BY 4.0) as "not a name". Also about 40 hours of FLEURS (CC BY 4.0, people reading sentences in English, Hindi, Telugu, Tamil and Spanish) and made-up typing, music and room sounds, because the first version opened by itself about 16 times per hour of talking.
- When a file changes, give it a new name: devices keep the old one by address.
- Check it with `tests/t-hey-duo-real.mjs` (needs the engine, see its first lines).
