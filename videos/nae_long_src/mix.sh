#!/bin/bash
# usage: mix.sh dossier_images voix.wav sortie.mp4   (musique + cloches ; durée lue dans cards.json)
cd "$(dirname "$0")"; F=$1; V=$2; OUT=$3; M=/mnt/project-files/musique/undertale-fallen-down-comforting.mp3; C=$(mktemp --suffix=.wav)
D=$(python3 -c "import json;print(json.load(open('cards.json'))['end'])"); FO=$(python3 -c "print(max(0,$D-2))"); read S0 S1 < <(python3 cloches.py $C)
ffmpeg -hide_banner -loglevel error -y -framerate 30 -i $F/f%05d.jpg -i "$V" -stream_loop -1 -i $M -i $C -filter_complex "\
[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:$D,asplit=2[v][vsc];\
[2:a]loudnorm=I=-29:TP=-2:LRA=11,aresample=44100,atrim=0:$D,afade=t=in:st=0:d=1.5,afade=t=out:st=$FO:d=2,volume='if(between(t,$S0,$S1),0.08,1)':eval=frame[m];\
[m][vsc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[md];\
[3:a]volume=0.42,aecho=0.8:0.5:90|170:0.25|0.15,aformat=channel_layouts=stereo[b];\
[v][md][b]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.89:level=0[a]" \
-map 0:v -map "[a]" -t $D -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -f $C
