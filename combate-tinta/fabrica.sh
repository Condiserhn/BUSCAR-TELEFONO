#!/bin/bash
# Renderiza las peleas del calendario una tras otra. uso: fabrica.sh salida desde hasta   (se puede cortar y repetir: salta las terminadas)
D=$(cd "$(dirname "$0")"; pwd); O=$1; mkdir -p "$O/tmp"; cd "$D"; python3 descripciones.py "$O"
for n in $(seq $2 $3); do T=$(ls "$O"/$(printf %02d $n)_*.txt); B=${T%.txt}; [ -s "$B.mp4" ] && continue; export FILM=pelea NUM=$n; X="$O/tmp/$n"
node render.mjs events $X.json >/dev/null 2>&1; python3 audio.py $X.json $X.wav >/dev/null; python3 sinsilencio.py $X.wav sonidos/whoosh-slow-hard.flac >/dev/null
node render.mjs video $X.mp4 0 1920 > $X.log 2>&1
ffmpeg -v error -y -i $X.mp4 -i $X.wav -c:v libx264 -preset fast -crf 24 -pix_fmt yuv420p -af volume=-4.5dB -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "$X.fin.mp4" && F=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$X.fin.mp4"); M=$(ffmpeg -hide_banner -nostats -i "$X.fin.mp4" -vn -af silencedetect=n=-42dB:d=0.4 -f null - 2>&1 | grep -c silence_dur)
if [ "$F" = 1920 ]; then ffmpeg -v error -y -i "$X.fin.mp4" -vf "fps=1/2,scale=160:-1,tile=20x2" -frames:v 1 "$O/tmp/$n.jpg"; mv "$X.fin.mp4" "$B.mp4"; rm -f $X.mp4 $X.wav $X.json; echo "HECHA $n $(basename $B) mudos=$M $(du -m "$B.mp4" | cut -f1)MB $(date +%H:%M)"; else echo "FALLO $n fotogramas=$F"; fi; done; echo LISTO $2-$3
