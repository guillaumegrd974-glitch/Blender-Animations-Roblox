#!/bin/bash
cd $(dirname "$0")
OUT=/home/user/work/isagi/frames
N=2982; P=${P:-4}; step=$(( (N+P-1)/P ))
for i in $(seq 0 $((P-1))); do a=$((i*step)); b=$(( (i+1)*step )); [ $b -gt $N ] && b=$N
  node render.mjs $a $b $OUT $((8800+i)) > /home/user/work/isagi/r$i.log 2>&1 &
done
wait; echo ALLDONE
