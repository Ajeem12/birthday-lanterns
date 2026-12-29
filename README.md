# Birthday lanterns (React + Vite)

## Edit
Change the name, dates, reasons and letter in `src/config.js`. Nothing else needs editing.

## Run locally
    npm install
    npm run dev

## Deploy on Vercel
1. Push this folder to a GitHub repo (or use the Vercel CLI).
2. In Vercel choose "Add New Project" and import it. Vercel detects Vite automatically.
   Build command: `npm run build`   Output directory: `dist`
3. Deploy and send her the link.

## Sound and vibration
- Sound is generated in the browser, so there are no audio files. Phones only allow it after a tap,
  which is why the page opens with a "Tap to open" screen.
- Vibration works on most Android phones. iPhones (Safari) do not support it, so it does nothing there.
- On iPhone, turn the silent switch off or the sound may stay muted.

## Countdown lock
The site opens at `unlockAt` in `src/config.js` (the viewer's local time).
To test before then, add `?preview` to the end of the URL. Do not send her that link.
