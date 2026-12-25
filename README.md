# Kure Social Card — Phone-first starter build

This is the first working frontend build for Kure Social Card.

## Brand tokens
- Background: `#110703`
- Accent: `#FF7A14`
- Font: Neulis Sans (licensed font files must be supplied by the owner)

## What works in this build
- Profile editing (name, bio, location, website)
- Profile image upload (kept in this browser's local storage)
- 11 requested social platforms plus Website and Other
- Add, edit, enable/disable, reorder and delete links
- Background/accent color customization
- Layout and button style options
- Live public-card preview
- Local browser persistence
- Public preview mode using `?card=public`

## Important limitation
This build is a frontend prototype. It saves changes in the current browser using `localStorage`. It does **not yet** provide cloud sync, owner authentication, a real published profile URL, database storage, or a working QR code. Those will be implemented in the next backend/deployment phase. Do not enter sensitive information.

## Open on Android
1. Download and extract the ZIP.
2. Upload the extracted files to a new GitHub repository using the GitHub website in Chrome.
3. The repository root must contain `index.html`, `styles.css`, and `app.js`.
4. Enable GitHub Pages for a quick preview, or connect the repository to Cloudflare Pages for the planned deployment.
5. Open the deployed URL. Changes are stored only in that browser until Supabase cloud persistence is added.

## Add Neulis Sans
Obtain the font files under the applicable license. Place these files in `assets/fonts/`:
- `NeulisSans-Regular.woff2`
- `NeulisSans-Medium.woff2`
- `NeulisSans-Bold.woff2`

If your licensed files use different names or formats, update the `@font-face` declarations at the top of `styles.css`. The app uses a sans-serif fallback if the files are absent.

## Next development phase
1. Configure Supabase project and database.
2. Add secure owner authentication and row-level security.
3. Add cloud profile/link/appearance persistence.
4. Add publish/draft workflow and QR generation.
5. Deploy production build to Cloudflare Pages and test on mobile.
