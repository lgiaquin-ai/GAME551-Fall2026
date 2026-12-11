# Validation — integrated preview v0.3.1

On December 11, 2026, live Chrome checks opened **Updating...** from its tape on a desktop HTTP preview, a 390 × 844 HTTP preview, and a direct HTML open. The description opened with the runtime and a sentence explaining Strata. The 25-second local MP4 played in the CRT, paused the room ambience during the screening, and returned to the cartoon at the end. All ten automated tests passed.

Updated December 10, 2026. The interaction and layout updates were checked with automated tests, simulated UI events and scene-coordinate comparisons. The browser observations below are from a previous Chrome check, which included a 390 × 844 embedded mobile viewport.

## Automated checks

`npm test`: **10 passed, 0 failed**. Coverage includes the four-corner CRT projection, Mesa time across date boundaries, the seasonal sunrise and sunset transitions, Dropbox access-key preservation, ten distinct tape slots, filmography credit fields, the lamp sequence, local asset references, classic-script parsing and the single installation's four distinct chapter files.

`node --check app.js` and `node --check serve.mjs`: passed.

A simulated click in each script build opened the gallery from the single wall hotspot. The former photos 91 and 90 now lead, with the camera portrait third and the remaining order preserved. All 91 stills were rebuilt from their originals and decoded. The 79 images with substantial shadows measured lower shadow error than the earlier exports. Simulated navigation checked controls, arrow keys, swipes and wrapping.

Six wall-toned overlays cover the label areas in both room views. The strips still open the gallery as one hotspot. The bundled Klee One Regular and SemiBold faces were checked for upright outlines and Latin glyph coverage.

**Plus 1** plays from the editing monitor as a video roman of the streets of Mesa while the cinematography reel is coming soon. Its 1080p stream retains all 1,564 source frames. Simulated open, playback and close events checked both script builds. The CRT dock's close button is in the header at the upper right.

Simulated clicks in both script builds checked the Work and About camera moves, matching scroll and shirt hotspots, the wide-room Contact overlay, the Home return and reduced motion. The filmography renders all 29 credits in the supplied order with dates in separate elements and playback accessed through the VHS cabinet. The closer Work framing was checked against the scroll coordinates.

Both script builds open the in-site résumé from Contact, reset its scroll position and return focus to the Résumé card on close. Both displayed page images match their 180 dpi PDF renders pixel for pixel. The reader also includes a screen-reader transcript. The LinkedIn and Letterboxd cards use their supplied links. The AP BIO Universal Season 4 row renders Television and the separate 2021 date.

All six CRT copies decoded from start to end with 480-pixel-wide H.264 video and AAC audio. The Website ZIP contains all six. Frame counts for Plus 1, Lyadixse and the 2nd Sight trailer match their supplied videos. Simulated CRT playback checked the new tape titles, descriptions and local sources, the preferred source order, and the Coming Soon state for a tape awaiting its film.

Simulated clicks on playable tapes enabled TV sound at the selected TV level even when room sound was off. During a screening the room picture continued and its ambience stayed silent, including when the TV was muted or paused. The room returned to its saved setting on tape completion, **Back to cartoon**, or an unavailable source. TV volume adjustments and sound toggles preserved the playhead, and the selected volume carried over between tapes and the cartoon. The Where Do the Cars Go description begins with “Entirely shot on a volume.” The hover styles use the original gold colors at the bolder stroke widths, with a translucent black edge for contrast.

The borderless layout and revised biography passed markup checks. Simulated fullscreen requests in both script builds checked entry, exit, Escape handling and a denied request. The room's aspect ratio and interactive coordinates were checked at four viewport sizes.

In both script builds, room sound was enabled at 50% on entry. A simulated autoplay denial retried on a click in the room. Controls shows hotspot hints, room sound and room volume. The room controls updated the ambience independently of the TV, reel and turntable. Day and night loops continued through opening and closing the window readout, and playback switched with the calculated Mesa daylight. The readout stayed over the window in eight viewport coordinate checks. The window button, close button, Escape, outside clicks and navigation all dismissed it.

Simulated startup clicks in both script builds checked fullscreen entry from the room and title, retry after a denied request, and exit with Home. The opening scene's scale was checked at the 1919 × 1079 reference size and at six additional viewport sizes. At 1920 × 930 and 1366 × 632, the widescreen opening image reaches both viewport edges and the tapes stay accessible. The CRT panel had at least eight pixels of clearance from the tape stack in coordinate checks at eight desktop, landscape and portrait viewport sizes.

Simulated clicks in both script builds opened the installation, played a chapter, switched to Coming Soon and returned to the installation. Moving to Coming Soon paused the chapter. Reopening the poster returned to the first project.

The lamp starts On. Simulated clicks in both script builds alternate between Dim and On and update the accessible label. The dimming layer softens the glow across the lamp opening, trim and desktop.

The v0.2 startup fix was prompted by opening index.html directly from the extracted download. HTTP pages load app.js as a module; direct file pages load generated portable.js as a classic script. The classic runtime was checked through the HTTP QA route `?portable=1`, where room playback and populated interactive controls were observed. Direct file-scheme navigation is not available to this browser-testing environment, so the actual file-open path on the user's desktop remains a verification limit. The portable script parses independently of any module loader.

FFprobe verified H.264 picture and AAC audio in the local movie/cartoon copies and AAC in the two ambience files. Exact properties and hashes are in media-manifest.json. The largest file is 89,075,968 bytes. As the Day Goes By has a verified duration of 1280.677 seconds, compared with 1280.666667 seconds in the original master.

Both room renders have 1,414 frames at 24 fps and a duration of 58.917 seconds. The complete night render decoded successfully. Matched frames were inspected around Wampa's climb and Anthony's interaction with the boxer.

The packaged night video contains the exact picture stream from the approved full preview. All 1,414 presentation timestamps match the daytime video. The local server returned valid byte-range responses for the room videos, night ambience, CRT cartoon and turntable track. The night video decoded through its final frame over HTTP.

FFmpeg decoded the complete 296.150-second turntable MP3 without errors. Its archived copy matches the supplied recording byte for byte.

An interrupted source stream near the end of As the Day Goes By was recovered before delivery. A strict FFmpeg decode check of the final 36 seconds, including the recovered join and ending, completed with no errors.

## Browser checks performed

| Area | Observed result |
| --- | --- |
| Initial load | The approved room artwork appears and the room animation plays; the preview is not black. |
| Portable entry | boot.js selects portable.js on the QA route; its script type is classic, not module. The room plays, the startup hint disappears, the lamp changes ON to DIM, and Where Do the Cars Go plays in the CRT. The download includes the same runtime for file URLs. |
| Standard HTTP entry | boot.js selects app.js with type=module. The new film plays through that entry too, and Back to cartoon restores the idle short. |
| Independent animation | Room and CRT cartoon both advance. Selecting a tape leaves the room at its current playback position. |
| CRT glass | Chrome displayed the cartoon inside the curved perimeter of both televisions. The cartoon fills the glass, and a selected VHS film fits its frame inside the same contour. Back to cartoon restores the default short. |
| As the Day Goes By | The first tape plays the local 854 × 462 film in both entry paths. Browser duration is 1280.677 seconds. The picture appears, sound and pause work, and the room continues at its existing playback position. |
| To Age is To Transform | The poster opens one project with the supplied description, three tools and four chapter buttons. Film, Tape, Digital and AI each play their own 1920 × 1080 clip in the project viewer. |
| Installation illustration | The edited artwork loads inside the project dialog, including through the portable entry. The title sits above the art as a heading. At 390 CSS pixels, the image and text stack within the panel. Digital chapter playback was checked after the addition. |
| Project audio and close | Enable sound unmutes the active project; Mute project mutes it. Closing the project stops its playback. The chapter switch and playback also work through the classic portable entry. |
| Where Do the Cars Go | The local H.264 copy shows a moving picture inside the CRT with no media error. Its duration is 277.418 seconds. Listening and pause work. |
| Video links | Checked both the regular and portable entry modes. The screening controls and immersive viewer keep visitors on the portfolio. |
| Other tapes | Each of ten tapes has its own accessible selection. An unprovided film shows its own title and Coming Soon state. No Quiet Place tape is present. |
| Return to cartoon | Back to cartoon restores the newly selected crt-short-v2.mp4, preserving its 752 × 560 picture and 28.042-second loop, and clears the selected tape. |
| Filmography | The return control and the supplied IMDb profile address were checked in the previous paper layout. |
| Mobile room | The filmography and room composition were checked at 390 × 844. The scene fits within that viewport. |
| Lamp | Clicking the lamp updates its local glow and accessible label. |
| Portfolio title | The top-left link and browser tab read Louis Anthony Giaquinto Portfolio. |
| Turntable | The supplied Talking Heads track plays directly in the room in both entry modes. Clicking the turntable pauses or resumes the audio and the rotation. Seeking to the last three seconds confirmed that the record stops when the song ends and starts again on click. |
| Record size | Compared each turntable at enlarged scale against its still artwork. The spinning texture fits the painted rim in the day and night views. Starting and pausing the track use the same outline in each view. |
| Mesa clock | The digital desk clock uses America/Phoenix. |
| Animated night view | The night loop uses the same room geometry as the day view for the CRT, clock, record and controls. The replacement clip uses the same media path, framing and timing. |
| Night lighting | The graded room display was inspected during Wampa's climb. The lamp and neon retain warm accents. The wall and floor have softer, lower highlights. |
| Scene switching | The alternate room video loads and seeks to the current loop position. A VHS screening can continue across a room transition. Back to cartoon restores the room's CRT short. |
| Night sound | Night mode selects room-night.m4a, the bird-free audio from NightNoBirds.mp4. The clock continues to show Mesa time. |
| Night interactions | The lamp control adjusts the glow and surrounding spill. The record spins in its calibrated outline with a brightness suited to the darker room. |

## Limits and content still needed

- **Publication:** no Git commit or public deployment has been made. The target is the interactive-portfolio subfolder in the existing GAME551-Fall2026 repository. GitHub access is still needed to publish from this conversation.
- **Film sources:** A Silent Night Drive awaits its playable file. The 2nd Sight tape includes the available trailer.
- **Portfolio content:** The cinematography reel is coming soon. The editing monitor shows the Plus 1 video roman in the meantime. To Age is To Transform is documented with its four videos, Anthony's description and a concept illustration.
- **Lamp:** the shading approximates how the lamp affects the nearby surfaces. The source footage includes baked-in reflections and other ambient light.
- **Animation:** the generated room has baked-in lighting, so the night grade approximates some shadows and reflections. A short blend at the end connects the night loop to its opening composition.
- **Device coverage:** Safari, Firefox, actual phones, screen readers, slow networks and a public GitHub Pages deployment remain untested. Native dialogs and controls provide keyboard semantics, but this pass is not a full accessibility audit.

## Recheck after adding content

Run the existing tests, then play each newly supplied source and confirm that it shows a picture, has the intended audio, and returns correctly to the cartoon. Verify the published subfolder URL after the actual Pages deployment completes. A Dropbox preview page alone is not evidence that its MP4 will play in a browser video element.
