#!/bin/bash
# Insère l'alerte spoiler. usage : monter_alerte.sh frames voix.mp3 alerte.mp3 image_coupe temps_coupe_voix duree_totale_origine sortie.mp4
set -e; cd "$(dirname "$0")"; F=$1 V=$2 A=$3 K=$4 T=$5 D=$6 OUT=$7; N=84; L=2.8; X=$(mktemp -d)
node alerte_spoiler.mjs $X/a $N; mkdir $X/f; TOT=$(ls $F | wc -l)
for ((i=0;i<TOT;i++)); do j=$i; ((i>=K)) && j=$((i+N)); ln -s $F/$(printf f%05d.jpg $i) $X/f/$(printf f%05d.jpg $j); done
for ((i=0;i<N;i++)); do ln -s $X/a/$(printf a%05d.jpg $i) $X/f/$(printf f%05d.jpg $((K+i))); done
ffmpeg -loglevel error -y -i "$V" -i "$A" -filter_complex "[0:a]aresample=44100,aformat=channel_layouts=mono,asplit[p][q];[p]atrim=0:$T,asetpts=N/SR/TB[x];[q]atrim=$T,asetpts=N/SR/TB[z];[1:a]aresample=44100,aformat=channel_layouts=mono,atempo=1.15,volume=-5.5dB,adelay=720:all=1,asetpts=N/SR/TB,apad,atrim=0:$L[y];[x][y][z]concat=n=3:v=0:a=1" $X/voix.wav
ND=$(python3 -c "print($D+$L)"); FO=$(python3 -c "print($ND-2)"); M=/mnt/project-files/musique/undertale-fallen-down-comforting.mp3
B1=$(python3 -c "print(int(($T+0.15)*1000))"); B2=$((B1+300))
ffmpeg -hide_banner -loglevel error -y -framerate 30 -i $X/f/f%05d.jpg -i $X/voix.wav -stream_loop -1 -i $M -f lavfi -i "sine=f=1000:d=0.18:r=44100" -filter_complex "\
[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100,apad,atrim=0:$ND,asplit=2[v][vsc];\
[2:a]loudnorm=I=-29:TP=-2:LRA=11,aresample=44100,atrim=0:$ND,afade=t=in:st=0:d=1.5,afade=t=out:st=$FO:d=2[m];\
[3:a]volume=6dB,afade=t=in:d=0.01,afade=t=out:st=0.16:d=0.02,asplit=2[s1][s2];[s1]adelay=$B1:all=1,asetpts=N/SR/TB,apad,atrim=0:$ND[b1];[s2]adelay=$B2:all=1,asetpts=N/SR/TB,apad,atrim=0:$ND[b2];\
[m][vsc]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[md];\
[v][md][b1][b2]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.89[a]" \
-map 0:v -map "[a]" -t $ND -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
