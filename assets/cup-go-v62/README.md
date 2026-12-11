# Cup & Go V6.2 demo assets

`roles-demo.webm` and `roles-demo.mp4` show the actual customer Expo web UI,
merchant console, and security console side by side at 1920 × 1080.
Recorded on 2026-12-11 against an isolated local SQLite demo server using
synthetic accounts and mock payments. Duration: approximately 2:15, no audio.

The recording includes administrator email MFA with the local delivery log,
a new order (`65E59756`), automatic customer status updates through preparation
and pickup, ML-DSA receipt verification, an invalid amount-tampered copy,
successful re-verification of the unchanged original, and audit events.

The three DOM views were captured concurrently with html2canvas/MediaRecorder.
A loopback-only recording proxy selected the demo API and allowed framing;
application source and production security headers were not changed.
Closed details content is excluded from capture to match its visible state.

WebM is remuxed VP9. MP4 is H.264/yuv420p at 12 fps with faststart.
`roles-poster.jpg` is an actual frame at 00:55. Both video files passed complete
software decoding with FFmpeg, and authentication, status, tamper, and audit
frames were visually checked. The Codex in-app browser closed its media tab
on playback, so in-app playback could not be verified in this environment.

`menu.jpg` and `checkout.mp4` retain the earlier customer-only capture.
