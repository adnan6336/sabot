#!/bin/bash
# the four pictures behind the loading screens and on the map cards (1600x900 -> public/assets/ui/map_<id>.webp)
cd "$(dirname "$0")"; export SIZE=1600x900 Q=high
EXTRA="t=warden:0:1:1:431,borzoi:1:5:4:212&tp=23,-33.5,1.45,-0.25,-2,-20,0.05,0.6" node shot.mjs lehrbach "/tmp/p_lehrbach.png|41,5.6,-37|10,3.4,-17|50"
EXTRA="t=jackal:13:5:3:87,rampart:6:4:12:550&tp=11,21.4,1.83,-0.3,-8,46,2.5,0.3" node shot.mjs kharan "/tmp/p_kharan.png|24,5,10|0,4.4,40|52"
EXTRA="t=specter:7:2:8:314,viper:4:8:9:73&tp=-35.2,-37.4,3.0,-0.25,-14,-22,-2.6,-0.4" node shot.mjs shimshal "/tmp/p_shimshal.png|-45,5.0,-54|0,2.4,-4|50"
EXTRA="t=rampart:12:9:14:77,kestrel:13:1:3:212&tp=177.6,-46.1,-1.54,-0.35,198,-86,-0.9,0.3" node shot.mjs sabir "/tmp/p_sabir.png|165,4.6,-38|205,7.5,-70|56"
