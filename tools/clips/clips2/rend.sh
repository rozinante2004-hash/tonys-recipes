#!/bin/bash
# rend.sh <n-lang>…: approved clips as videos into reclip/video, three side by side (1–12 by their own folder, 13–27 by clips2)
S=${S:?the folder that holds clips2, clip1he … clip12he}; export S
cd $S/clips2; node page.js > /dev/null; (cd pub && exec python3 -m http.server 8171 --bind 127.0.0.1 >/dev/null 2>&1) & SRV=$!; trap 'kill $SRV' EXIT; sleep 1
one(){ n=${1%-*}; l=${1#*-}; if [ $n -lt 13 ]; then d=$S/clip$n$([ $l = he ] && echo he); cd $d; case $1 in 1-he) f=my-kitchen-notes-how-to-import-from-url-he.mp4;; 2-he) f=my-kitchen-notes-how-to-recipe-video-he.mp4;; *) f=$(basename $(ls my-kitchen-notes-how-to-*-$l.mp4 | head -1));; esac; o=$S/reclip/video/$f; node render.js $o 1080 30 > $S/reclip/vlog/$1.txt 2>&1
  else cd $S/clips2; slug=$(node -e "const {C}=require('./spec.js');console.log(C[process.argv[1]].slug)" $n); o=$S/reclip/video/my-kitchen-notes-how-to-$slug-$l.mp4; node render.js $o 1080 30 $1 > $S/reclip/vlog/$1.txt 2>&1; rm -f $1.wav; fi
  ffmpeg -y -loglevel error -ss 2.0 -i $o -frames:v 1 -vf scale=540:540 -q:v 3 ${o%.mp4}.jpg; echo "$1 $(basename $o) $(ffprobe -v error -show_entries format=duration -of csv=p=0 $o) s $(du -k $o | cut -f1) KB $(tail -1 $S/reclip/vlog/$1.txt | cut -c1-60)"; }
export -f one; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
