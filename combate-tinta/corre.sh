#!/bin/bash
# renderiza una pelicula suelta. uso: corre.sh <FILM> <salida.mp4>
set -e -o pipefail; cd "$(dirname "$0")"; export FILM=$1; B=$2; X=${B%.mp4}.tmp
node render.mjs events $X.json; python3 audio.py $X.json $X.wav; python3 sinsilencio.py $X.wav sonidos/whoosh-slow-hard.flac
node render.mjs video $X.mp4 0 1920 | tail -1
ffmpeg -v error -y -i $X.mp4 -i $X.wav -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -af volume=-4.5dB -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart $B
F=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $B); [ "$F" = 1920 ] || { echo FALLO $F; exit 1; }; echo "fotogramas $F mudos $(ffmpeg -hide_banner -nostats -i $B -vn -af silencedetect=n=-42dB:d=0.4 -f null - 2>&1 | grep -c silence_dur || true)"
ffmpeg -v error -y -i $B -vf "fps=1,scale=170:-1,tile=16x5" -frames:v 1 ${B%.mp4}.jpg; rm -f $X.mp4 $X.wav $X.json; echo LISTO
