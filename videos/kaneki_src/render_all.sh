#!/bin/bash
cd /home/claude/work/kaneki/render
N=3762; P=4; step=$(( (N+P-1)/P ))
for i in $(seq 0 $((P-1))); do a=$((i*step)); b=$(( (i+1)*step )); [ $b -gt $N ] && b=$N
  node render.mjs $a $b /home/claude/work/kaneki/frames $((8800+i)) > /home/claude/work/kaneki/r$i.log 2>&1 &
done
wait; echo ALLDONE
