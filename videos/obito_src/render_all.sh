#!/bin/bash
cd $(dirname "$0")
N=3515; P=4; step=$(( (N+P-1)/P ))
for i in $(seq 0 $((P-1))); do a=$((i*step)); b=$(( (i+1)*step )); [ $b -gt $N ] && b=$N
  node render.mjs $a $b /home/user/work/obito/frames $((8800+i)) > /home/user/work/obito/r$i.log 2>&1 &
done
wait; echo ALLDONE
