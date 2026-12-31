#!/bin/bash
# Renderiza la presentacion de uno o varios personajes. uso: presenta.sh salida NOMBRE...
D=$(cd "$(dirname "$0")"; pwd); O=$1; shift; mkdir -p "$O/tmp"; cd "$D"
for q in "$@"; do export FILM=presenta Q=$q; X="$O/tmp/$q"; B="$O/presentacion_$(echo $q | tr 'A-Z' 'a-z')"
T=$(node render.mjs events $X.json >/dev/null 2>&1; python3 -c "import json;print(round(json.load(open('$X.json'))['total']*24))"); python3 audio.py $X.json $X.wav >/dev/null; python3 sinsilencio.py $X.wav sonidos/whoosh-slow-hard.flac >/dev/null
node render.mjs video $X.mp4 0 $T > $X.log 2>&1
ffmpeg -v error -y -i $X.mp4 -i $X.wav -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -af volume=-4.5dB -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "$X.fin.mp4"
F=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$X.fin.mp4"); M=$(ffmpeg -hide_banner -nostats -i "$X.fin.mp4" -vn -af silencedetect=n=-42dB:d=0.4 -f null - 2>&1 | grep -c silence_dur)
if [ "$F" = "$T" ]; then mv "$X.fin.mp4" "$B.mp4"; ffmpeg -v error -y -i "$B.mp4" -vf "fps=2,scale=150:-1,tile=16x5" -frames:v 1 "$O/tmp/$q.jpg"; rm -f $X.mp4 $X.wav $X.json; echo "HECHA $q fotogramas=$F mudos=$M $(date +%H:%M)"; else echo "FALLO $q $F de $T"; fi; done; echo LISTO
