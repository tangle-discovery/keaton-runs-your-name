#!/bin/bash
# Cut the eight shots out of the film as grey 25 fps frames, in the folder you run this from. Needs curl and ffmpeg.
# These are the times and settings the first maker used, collected into one script afterwards. This script itself has not been run.
set -e
FILM=college-1927.mp4
[ -s "$FILM" ] || curl -fL -o "$FILM" 'https://archive.org/download/BusterKeatonCollege1927/Buster%20Keaton%20-%20College%20%281927%29.mp4'
[ "$(shasum -a 1 "$FILM" | cut -d' ' -f1)" = 3dd0b48060bb6812a7d78202aa8c65e8cbb94f35 ] || { echo 'This is not the copy of the film the page was made from, so the times below may not fit.' >&2; exit 1; }
mkdir -p t
cut() { mkdir -p "f/$1"; ffmpeg -loglevel error -y -ss "$2" -to "$3" -i "$FILM" -pix_fmt gray -start_number 0 "f/$1/%04d.png"; n=$(ls "f/$1" | wc -l | tr -d ' '); echo "$1 $n frames, the maker had $4"; }
cut house 3701.4  3707.72 158
cut park  3727.36 3735.9  214
cut stad  2354.2  2363.4  230
cut stand 2341    2351    250
cut jump  2272.6  2276    85
cut legs  2275.4  2278.6  80
cut face  2587.24 2589.6  59
cut face2 2593.64 2597.0  84
