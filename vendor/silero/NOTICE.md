# Speech detector (is someone speaking?)
- Silero VAD, MIT, Copyright (c) 2020-present Silero Team (github.com/snakers4/silero-vad). `vad.bin` holds the weights of `silero_vad_16k.safetensors` as 8-bit numbers, made with `scripts/build-hear.mjs`.
Used by KC in Talk mode to notice when a person speaks and when they have finished. Calculated on the device by `kc-hear.js`; the sound for this never leaves it.
