# For Christabel — with love, Emmanuel

A cinematic, responsive love-story experience built with plain HTML, CSS and JavaScript. It runs as a static site and is ready for GitHub Pages; there is no build step or server.

## Add Emmanuel's original media

The three photo filenames were supplied with the project request, but the image files themselves were not available in the workspace. Copy the original, unmodified photographs into `assets/images/` with these exact names:

- `1001435983.jpg`
- `1001435960.jpg`
- `1001435981.jpg`

Add Emmanuel's original voice note as `assets/audio/emmanuel-voice.mp3`. The browser's native audio element also supports compatible M4A, WAV and OGG files; if using another extension, update `voiceFile` in `js/main.js`.

Add the original video as `assets/video/emmanuel-christabel.mp4`. The player preserves its aspect ratio and original sound. If the file is in another format, update `videoFile` in `js/main.js` to match.

Until those original files are added, the gallery and media scenes show a clear, non-broken notice. No stock or generated photos, video, or voice recording are included. The letter narrator uses the browser's built-in speech synthesis when available; the words remain readable if narration is unsupported or disabled. The soft ambient tones and chimes are synthesized locally with Web Audio after the first tap, so there is no third-party music or audio dependency.

After adding each original media file, set its matching availability flag near the top of `js/main.js` in `mediaAssets` to `true` (`voice`, `video`, or the corresponding `photos` entry in filename order). This keeps the default project from requesting files that are not present and makes each media player load only when its original asset has been supplied.

## Preview locally

Open `index.html` in a modern browser. For local testing with media playback and browser speech features, serve this folder over HTTP, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/christabel-love-surprise/` if the server is started in the parent folder, or `http://localhost:8000/` if started inside this project folder.

## Publish on GitHub Pages

1. Create a **public** GitHub repository named `christabel-love-surprise`.
2. Upload the **contents** of this folder (including `index.html`, `css/`, `js/` and `assets/`) to the repository's root on the `main` branch. Do not upload only the outer project folder as a nested directory.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and the `/ (root)` folder, then save.
4. Wait for the Pages deployment to finish. The site will be available at `https://YOUR-USERNAME.github.io/christabel-love-surprise/`.

All site asset references are relative paths, so the project works in the repository subpath on GitHub Pages. Keep the original media files in the listed asset paths before publishing.
