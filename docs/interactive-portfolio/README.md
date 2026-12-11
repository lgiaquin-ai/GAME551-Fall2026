# Louis Anthony Giaquinto Portfolio

An illustrated studio is the navigation for this portfolio. Visitors explore Anthony's films, cinematography, immersive work and set photography by choosing familiar objects in the room. The room animation, CRT cartoon, soundscape and interactive controls run independently.

## Open the downloaded site

1. Download the ZIP and choose **Extract All**. Do not open the HTML inside the ZIP viewer.
2. Open the extracted **interactive-portfolio** folder.
3. Double-click **index.html**. Keep the scripts and assets folder beside it.

This ZIP contains the complete portfolio, including the room animation, gallery, résumé, the 1080p **Plus 1** video roman, all seven CRT screenings, and the four installation videos.

The included portable runtime supports direct file opening in a desktop browser. A public website address requires deployment. The included media and Mesa day and night transitions work offline.

## Edit and preview in VS Code

Open this folder in VS Code, then run:

```sh
npm run dev
```

Open `http://localhost:4173` while that terminal is running. There are no packages to install. Node 20+ is sufficient. VS Code Live Server or `python3 -m http.server 8000` also works. HTTP previews use the editable source modules. Direct file opening automatically uses the bundled classic script, avoiding the browser's restriction on loading modules from file URLs.

After editing the source modules, run `npm run build:portable` to update the double-clickable copy before distributing the folder again. Editing the modules needs no rebuild for the HTTP preview.

## What is implemented

- The accepted **Interactive.mp4** animation supplies the picture. Its web copy is still 1920 × 1080 at 24 fps and is approximately 59 seconds long.
- The 28-second CRT cartoon fills the curved glass in both room views, with a slight edge crop. Soft shading and reflections blend it with the illustrated television.
- Each of ten VHS tapes has its own accessible button. Selecting a tape shows the project logline when one is available. A playable tape starts with TV sound and silences the room ambience while the room animation continues. Room sound returns according to its own setting when the tape ends or you select **Back to cartoon**.
- The neon sign opens Anthony's supplied IMDb profile. The editing monitor opens **Plus 1**, a video roman of the streets of Mesa, while the cinematography reel is coming soon.
- The Home view opens edge to edge in the browser. The framing adjusts to keep the tape stack accessible when the browser toolbar shortens the view. The first click in the room or on the portfolio title requests browser fullscreen, and **Home** toggles it on and off. Work and the scroll zoom into the filmography. About and the shirt hotspot zoom into Anthony's biography. Contact opens an overlay over the wide room.
- The filmography zooms into a centered parchment scroll with the room blurred on either side. Its 29 credits use compact, upright Klee One lettering, with descriptions below titles and years aligned on the right. Select films for the CRT from the VHS cabinet.
- The immersive poster opens **To Age is To Transform**, an installation with four selectable videos. **Next** opens a Coming Soon page for future projects. **Previous** returns to the installation.
- The film strips open a gallery of 91 set photos, film frames and posters. The former photos 91 and 90 lead, followed by the camera portrait and the rest of the gallery order. Browse with **Previous**, **Next**, the arrow keys or a swipe.
- The lamp starts **On** and each click toggles it between **On** and **Dim**. Clicking the turntable plays or pauses Talking Heads’ **This Must Be the Place (Naive Melody)** directly in the room. The record makes one turn every 12 seconds while audio plays. Pausing preserves the angle.
- The digital desk clock uses `America/Phoenix`. The room shows the daytime loop between calculated sunrise and sunset in Mesa and the nighttime loop from sunset to sunrise. Click the window to see **Mesa, AZ** with the local time, sunrise and sunset over the glass while the room keeps playing.
- The approved night loop puts the moon in the upper-right pane, brings out the MIX building's cyan and violet lights, and shows a shooting star around 0:20. The night soundscape uses **NightNoBirds.mp4**.
- The room animation loops continuously. Room sound is enabled at 50% on entry and starts on the first eligible click if the browser blocks autoplay. **Controls** in the lower-left corner contains the room sound toggle, room volume and hotspot hints. The CRT has its own **Listen to the TV** button and **TV volume** slider to the right of the tapes.

## Class write-up

The project turns portfolio navigation into a small explorable environment. Physical objects communicate their destinations: VHS tapes select films, the filmography is a scroll, celluloid leads to photography, and a theater poster leads to immersive projects. This gives the work a spatial context and lets visitors choose their own order.

The artwork and animation were developed through iterative AI-assisted image and video generation directed by Anthony. The room and CRT story were generated separately so that selected films can replace the cartoon while the room continues. The accepted room features Anthony editing, Wampa exploring, and the boxer returning to rest. The independent black-and-white cartoon follows a couple through a storm and an alien encounter and returns to its opening composition.

The implementation uses standard HTML, CSS and JavaScript, with no framework or build requirement. A fixed 1920 × 1080 coordinate system scales with the room, while a projective transform aligns the CRT surface with the artwork. Audio is kept separate from the background video so a bird-free night soundscape can replace the daytime mix at the same playback position. Text and accessible controls stay independent of the painted lettering.

## Connect portfolio content

Edit the filmography in `portfolio.filmography` in **content.js**. Entries take a `title` and a `format` or `status`. Add `year` for a date in the right column and `role` for an additional credit in the description. The biography lives in the About dialog in **index.html**.

The **Résumé** card in Contact shows the two original résumé pages in a scrollable reader. **Back to contact** returns to the overlay with links to email, IMDb, LinkedIn and Letterboxd. To update the résumé, render the replacement PDF pages to WebP in **assets/documents**, then update the images and the screen-reader transcript in **index.html**. Edit the social profile URLs in `portfolio.contact` in **content.js**.

Edit **content.js**. Each VHS entry has a unique `id` and a `title`. Set `logline` to show a sentence under the selected title. The CRT tries the compact `crtSrc` first, followed by `videoSrc`. Use file paths or direct MP4/WebM URLs for these fields. Dropbox MP4 links are converted to inline `raw=1` URLs with their access key.

The **Where Do the Cars Go** description opens with “Entirely shot on a volume.” The film has a 480-pixel-wide CRT copy and a 1280 × 676 H.264/AAC copy. The **BLOCKMASHER Early AI Project** tape plays the full 5-minute, 4-second **Block Masher** from a local H.264/AAC CRT copy.

**Plus 1** occupies the former Home Video tape slot. The video roman blends film, tape, digital footage, and AI to bring together culture, technology, community, and the arts on the streets of Mesa.

The **Updating...** tape plays the 25-second Strata short from the included MP4. The CRT description introduces the short and explains how Strata was used to make it.

Set `reel`, `reelTitle`, and the optional `reelIntro` to update the video and its introduction on the editing monitor. Add gallery images to **assets/images/gallery** and list their relative paths and alternative text in `photographs`. An immersive project can use a single `videoSrc` or a `chapters` array for several videos in one project.

**As the Day Goes By** runs approximately 21 minutes 21 seconds in both its 480-pixel-wide CRT copy and its 854 × 462 web copy. See the media inventory for exact durations and sizes.

The turntable uses the supplied **2003 Remaster** of **This Must Be the Place (Naive Melody)**, packaged as a 4-minute, 56-second local MP3. Its path is set by `music.audioSrc` in `content.js`. The record stops at the end of the track, and another click starts it from the beginning.

## To Age is To Transform

This is one interactive museum installation. A timeline was projected onto the floor; visitors stood at different points along it to trigger a corresponding video projection in front of them. Anthony used **TouchDesigner, NDI and QLab**, with four sequences: **Film, Tape, Digital and AI**.

The project viewer opens with a concept illustration of the installation next to Anthony's description. The project title appears as a page heading above the artwork. The four supplied sequences share a player. Choosing a chapter loads its video. Changing project pages or closing the viewer pauses playback. Future entries in `immersiveProjects` appear in order before the Coming Soon page. The viewer has a sound control, and all four H.264/AAC web copies retain 1920 × 1080 resolution and 29.97 fps.

## Files

| File | Purpose |
| --- | --- |
| index.html | Room, semantic controls, accessible dialogs and media surfaces |
| styles.css | Responsive studio layout, paper filmography, film-strip gallery and prop states |
| app.js | Interactions, media switching, audio synchronization and Mesa daylight |
| lib.js | Perspective mapping, Mesa time and sunrise and sunset, and media URL handling |
| scenes.js | Calibrated object positions shared by the day and night videos |
| content.js | Film links, filmography, contact, IMDb, reel, projects, photographs and music metadata |
| boot.js | Selects the HTTP module entry or the direct-file portable runtime |
| portable.js | Generated classic JavaScript bundle for double-clicking index.html |
| build-portable.mjs | Regenerates that bundle without external packages |
| assets/media | Compressed local room/CRT videos and day/night audio |
| assets/images | Room artwork, 91 gallery stills, installation illustration, record sprite, parchment grain and favicon |
| assets/fonts | Embedded Klee One Regular and SemiBold for the portfolio lettering. Includes the SIL Open Font License. |
| assets/documents | Original résumé PDF and two lossless WebP page renders for the in-site reader |
| serve.mjs | Local static server with video byte-range support |
| tests | Coordinate, time-zone, sunrise and sunset, source-mapping and asset checks |
| docs | Media inventory, deployment instructions and known limitations |

See `docs/MEDIA.md` and `docs/media-manifest.json` for the exact files, dimensions, durations and integrity hashes included in this version.

## GitHub Pages delivery

This project is built for the class repository:

`https://github.com/lgiaquin-ai/GAME551-Fall2026`

Place this folder at `interactive-portfolio/` inside that repository. Keep the existing assignments and root page intact. After committing and pushing to the branch already used by GitHub Pages, the intended portfolio address is:

`https://lgiaquin-ai.github.io/GAME551-Fall2026/interactive-portfolio/`

That address is the intended destination, not a claim of deployment. Follow `docs/DEPLOYMENT.md` for the exact steps. All internal asset paths are relative so the project works in a repository subfolder or on EC2.

This downloadable version has not been committed to the class repository or published. GitHub access is needed to perform that step from this conversation. The source and documentation are ready to place in the repository; each included file fits GitHub's 100 MiB per-file limit. Exact sizes are recorded in the media inventory.

## Validation

Run `npm test`. See `docs/VALIDATION.md` for the actual browser and media checks performed for this version.

## Current production limits

Day and night use two renders of the same 59-second animation. The night version grades the original footage and adds the moon behind Rompa's path. The generated scene includes baked-in lighting, so the night grade approximates the room's lighting and shadows. Switching views seeks to the current position in the loop and uses the same alignment for the CRT, tapes, clock, lamp and turntable.

The lamp's Dim state softens its glow in the shade and on the window trim and desktop.

Additional films and photographs can be added as they become available. All four immersive project chapters play within the project viewer.

## Credits and services

- Klee One lettering is by the Klee Project Authors and is bundled under the SIL Open Font License. [Font source](https://github.com/fontworks-fonts/Klee)
- Concept, artwork/video direction, films and project content: Anthony Giaquinto.
- Image/video production: Anthony's supplied AI-assisted artwork and Higgsfield exports.
- Front-end implementation and documentation: built in collaboration with ChatGPT/Codex.
- The sunrise and sunset calculations use NOAA's solar position equations. [Calculation reference](https://gml.noaa.gov/grad/solcalc/solareqns.PDF)
- Time-zone display: the browser's `Intl.DateTimeFormat` with `America/Phoenix`.

Original video uploads remain unchanged. Compressed copies are used only for web delivery.
