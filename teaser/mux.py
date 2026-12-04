"""Gabungkan video layar + suara narasi (sesuai timeline) + musik latar -> MP4 akhir."""
import json, subprocess
from pathlib import Path
here = Path(__file__).parent; W = here / 'work'
tl = json.loads((W / 'timeline.json').read_text())
vdur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(W / 'screen.mp4')]))
subprocess.run(['python3', str(here / 'music.py'), str(vdur), str(W / 'music.wav')], check=True)
inputs = ['-i', str(W / 'screen.mp4'), '-i', str(W / 'music.wav')]
fc = []; labels = []
for i, s in enumerate(tl):
    inputs += ['-i', str(W / 'audio' / f"{s['id']}.mp3")]
    ms = int(s['at'] * 1000)
    fc.append(f"[{i+2}:a]adelay={ms}|{ms},volume=1.0[v{i}]"); labels.append(f'[v{i}]')
fc.append(''.join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest[voice]")
fc.append("[1:a]volume=0.13[bg]")
fc.append("[voice][bg]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]")
out = here / 'siazizpeduli-teaser-v2.mp4'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', str(vdur), '-movflags', '+faststart', str(out)], check=True)
print(out, round(vdur, 1), 's')
