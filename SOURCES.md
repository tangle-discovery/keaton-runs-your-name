# Sources

## The film
College (1927), starring Buster Keaton, released by United Artists.
Director: the title card in this copy reads "Directed by James W. Horne". Silent Era lists Horne and Keaton and notes that "Horne was credited as director, but most of the film was actually directed by Keaton" (https://www.silentera.com/PSFL/data/C/College1927.html). The page says exactly that.
Release day: Wikipedia gives 27 September 1927, Silent Era 9 September 1927. The page and the post say only "1927".

Copy used: https://archive.org/details/BusterKeatonCollege1927
File: "Buster Keaton - College (1927).mp4", 216,230,335 bytes, 492x360, 25 fps.
SHA-1 3dd0b48060bb6812a7d78202aa8c65e8cbb94f35. The Internet Archive lists the same SHA-1 today.

| Used for | Seconds into that file | He faces |
|---|---|---|
| Run past the houses | 3701.4 to 3707.7 | right |
| Run through the park, over hedges | 3727.4 to 3734.0 | right |
| Stadium hurdles | 2354.2 to 2363.0 | left |
| Standing on the track (a dot) | 2341.0 to 2343.6 | front |
| The dive into the sand | from 2272.6 | |
| Legs in the air | from 2275.4 | |
| The face | 2593.6 to 2597.0 | front |

The pole vault through the window was done by a double, so it is not used. The restaurant scenes contain blackface and are not used.
Frames are trimmed, moved, tilted, sized and re-timed. None is mirrored, coloured, sharpened or redrawn. Where he must run left, film of him running left is used.

## Public domain in the United States
- Works published in the United States before 1931 are in the public domain, whether or not they were renewed: https://guides.library.cornell.edu/copyright/publicdomain
- Silent Era gives the film's rights status as public domain in the USA; Wikimedia Commons marks its own copy PD-US-expired.
- No date is claimed for when it became free. It was registered on 10 September 1927 (LP24409). A search of the scanned renewal catalogues for 1954 to 1956 found no renewal, which would mean 1955, but the scans have reading errors and the page images were not checked.
- The archive.org item carries no rights statement. The claim rests on the film's age, not on the uploader. Only the 1927 picture is used: no score, no titles, no restoration's added material. Copies made from recent Blu-ray restorations were left out on purpose.
- This is the position in the United States. Other countries were not checked.

## Other parts
- Typed letters: Hershey fonts, https://en.wikipedia.org/wiki/Hershey_fonts. Their notice is in `THIRD-PARTY.md`. Letters those fonts lack (Chinese, Arabic, symbols) are drawn from the visitor's own fonts and thinned to a line in the browser.
- Sound: made in the browser as it plays. No recording.

## Rebuild
See `README.md`. `source/cut_frames.sh` cuts the shots out of the film, `source/match.py` and `source/atlas.py` find him in the frames and pack them.
The last two read `trk.json` and `old/trk_*.json`, where he is in each frame, partly marked by hand. Those files are not in this repository, so the frames cannot be cut again without marking him again.
They hold, for each frame: `kx` where he is across the frame, `g` the ground, `P` the distance run in body heights; and `H`, his height in pixels.
