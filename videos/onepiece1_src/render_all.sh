#!/bin/bash
# usage : ./render_all.sh FRAME_DEBUT FRAME_FIN DOSSIER
cd $(dirname "$0")
A=${1:-0}; N=${2:-3156}; OUT=${3:-/home/user/work/op1/frames}; P=${P:-4}; step=$(( (N-A+P-1)/P ))
mkdir -p $OUT
for i in $(seq 0 $((P-1))); do a=$((A+i*step)); b=$((A+(i+1)*step)); [ $b -gt $N ] && b=$N
  node render.mjs $a $b $OUT $((8800+i)) > $OUT/../r$i.log 2>&1 &
done
wait; echo ALLDONE
