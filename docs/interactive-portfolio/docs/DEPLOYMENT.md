# Deploy the class project

## GitHub Pages

1. Open or clone `https://github.com/lgiaquin-ai/GAME551-Fall2026`.
2. Copy the complete project folder into that repository as `interactive-portfolio`. Include `assets/media` and `assets/images`.
3. Verify locally with `npm run dev` from that subfolder. Test at least one VHS tape, the CRT cartoon, sound/mute and the room loop.
4. Commit the new folder, then push to the branch already published by GitHub Pages. Do not replace the class repository's root `index.html` or other assignments.
5. In the repository's Pages settings, retain the current deployment method. If Pages has not been configured, use the required class branch/root deployment or its existing Actions workflow.
6. After GitHub reports a successful deployment, open `https://lgiaquin-ai.github.io/GAME551-Fall2026/interactive-portfolio/` and verify asset loading and film playback.

No dependency install, server build, tokens or API keys are needed for the static site. `serve.mjs` is only a local development convenience; GitHub Pages serves the static files directly.

Use Git in VS Code, GitHub Desktop or the command line for the complete folder. The larger included film copies exceed GitHub's 25 MiB browser-upload limit but fit its 100 MiB Git file limit. See [GitHub's file-upload documentation](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).

This version has not been pushed or deployed. Before publishing, check the existing repository branch and Pages setup, then add only this new folder. Do not change another assignment's deployment or overwrite its files. GitHub access from this conversation has not yet been connected.

## EC2 alternative

Copy this folder to the chosen web root and serve it with the existing HTTP server. Keep the relative asset paths and use HTTPS for any external media URLs. Use the web copies in `assets/media` for deployment.

## Content updates

For the hosted or local HTTP site, change film URLs, photos or project videos in `content.js` and add their assets. Run `npm run build:portable` before redistributing the downloadable folder so direct file opening also uses the latest content. The build uses only Node's built-in modules and needs no packages to install. Commit both the edited sources and regenerated portable.js.

A newly added movie is not considered playable until its actual browser stream has been tested. Keep publicly linked videos accessible to the intended visitors.

## Opening the download on Windows

Choose **Extract All** on the ZIP. Open the extracted interactive-portfolio folder and double-click index.html. The complete folder is required: HTML, scripts and assets must stay together. This version includes a classic-script runtime for that direct-opening path, so a local server is optional for viewing.

For editing, open the folder in VS Code, run `npm run dev` in its terminal, keep that process running, and visit http://localhost:4173. A localhost address works only while the server is running on that same computer; it is not a public website address.
