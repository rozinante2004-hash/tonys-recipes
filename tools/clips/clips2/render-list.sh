#!/bin/bash
# render-list.sh <n-lang>…: the approved clips as videos (video/), with a still at 2.0 s
for k in "$@"; do slug=$(node -e "const {C}=require('./spec.js');console.log(C[process.argv[1]].slug)" ${k%-*}); out=video/my-kitchen-notes-how-to-$slug-${k#*-}.mp4
  node render.js $out 1080 30 $k 2>&1 | grep -E "sound|ffmpeg exit"
  ffmpeg -y -loglevel error -ss 2.0 -i $out -frames:v 1 -vf scale=540:540 -q:v 3 ${out%.mp4}.jpg
  echo "$k $slug $(ffprobe -v error -show_entries format=duration -of csv=p=0 $out) s, $(ffmpeg -i $out -af volumedetect -f null - 2>&1 | grep -o 'max_volume: [-0-9.]* dB'), $(du -k $out | cut -f1) KB"; rm -f $k.wav; done
