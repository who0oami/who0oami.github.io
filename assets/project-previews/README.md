# Homepage project previews

The homepage uses CSS device frames in `../project-previews.css`, linked to each project's existing detail section. Screen contents remain static to avoid loading apps or videos on the homepage.

- `gongnong-player.webp`: optimized from the public Gongnong service's `https://ksl-tube-frontend.vercel.app/assets/feature-player-DPIC17b0.png` (1,539 × 769 source). This is the service's published player visual.
- Cup & Go reuses `../cup-go-v62/menu.jpg`, the verified V6.2 Expo web mobile capture already used by the project's checkout video.
- Outreach reuses `../portfolio/beauty-partner-research.webp`; its surrounding workflow is labeled as a reconstruction of the business process.
- Flow is a CSS mockup based on the archived SwiftUI `ParkingStatusView` in `Thejoeun_PlayGround/archive/team-practice/ttukseom/swift/hangangpark/hangangpark/View/`. It is explicitly labeled as a mockup. Counts use `—` instead of historical or invented live data.

All four previews are named links. Decorative screen contents are hidden from assistive technology, while captions distinguish screenshots from reconstructed views. Images load lazily, and hover motion respects reduced-motion preferences.

The shared `journey-reader.js` opens each project's matching `.p-case` from `projects.html` in the homepage dialog. Keep detailed explanations in that source page; the reader reuses them rather than maintaining another copy. `project-reader.css` adapts their headings, visuals and Cup & Go video to the reading layout. Previous/next links show one project at a time; closing restores the original link's focus and removes media. Ordinary links remain as the no-JavaScript, modified-click and fetch-error fallback.
