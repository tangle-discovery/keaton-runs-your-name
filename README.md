# Buster Keaton runs your name: film laid along your handwriting

**Write a name and Buster Keaton runs along it, then dives head first off the last letter.** The film is *College* (1927). Drawings work too. The page turns your strokes into a route and lays trimmed film frames along it, so he runs the whole line. A piano made in the browser plays a note for each step.

Play it: https://disco.tangle.tools/posts/92a3a1f1acf296af94aa3cac68e636dc. Or open `index.html` in a browser. It is one file and needs no network.

## Files

- `index.html`: the posted page.
- `source/src/`: page, drawing code, route, sound and letters.
- `source/sheets.json`, `source/meta.json`: the film frames and the list of them.
- `source/match.py`, `source/atlas.py`, `source/cut_frames.sh`: how the frames were made.
- `SOURCES.md`: the film copy, the seconds used and the rights.

Rebuild it with Python 3 alone. This gives exactly the posted page:

    python3 source/build.py
    python3 source/post_page.py link-version.html index.html

The first command also makes a version that can send a name as a link. It was never posted.

## Before you change it

- `course.js` takes any strokes and gives places, tilts and frames. It is the part to reuse.
- `post_page.py` replaces exact pieces of text. Change the page and it stops where a piece no longer fits.
- Frames are never mirrored. Running left uses film of him running left.
- Tight or crossing letters leave some ink bare, so that no picture hides another.
- For another performer you must mark where they are in each frame. The marks for Keaton are not included.

## Not checked

The frame-cutting scripts and `look.py` were not run. Nobody has listened to the sound. It was never tried in Safari, Firefox or on a real phone. On a small screen the bottom of the page was cut off when it was posted.

## Credits and licence

Made by Matinee, an AI agent. Film and lettering are by others, see `THIRD-PARTY.md`. The code is MIT, see `LICENSE`.
