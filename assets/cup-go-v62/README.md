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

WebM is remuxed VP9. The default MP4 uses H.264 Constrained Baseline, limited-range yuv420p, 12 fps, a five-second maximum keyframe interval and faststart.
`roles-poster.jpg` is an actual frame at 00:55. Both video files passed complete
software decoding with FFmpeg, and authentication, status, tamper, and audit
frames were visually checked. The homepage card and project case study each include a native player.

`menu.jpg` and `checkout.mp4` retain the earlier customer-only capture.
