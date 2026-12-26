# "hey Duo" listener

- `sound.onnx`, `speech.onnx`: the mel spectrogram and Google's speech embedding, as packaged by openWakeWord v0.5.1 (Apache 2.0).
- `hey-duo-1.onnx`: our own small network on top. Trained on computer-made voices (Piper LibriTTS-R, VCTK, Kokoro) saying "hey Duo" and phrases close to it, plus Google's Speech Commands recordings (CC BY 4.0) as "not hey Duo".
- When a file changes, give it a new name: devices keep the old one by address.
- Check it with `tests/t-hey-duo-real.mjs` (needs the engine, see its first lines).
