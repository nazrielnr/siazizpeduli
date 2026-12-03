"""Buat suara narasi (TTS Indonesia, suara perempuan) per segmen + durasinya."""
import json, subprocess, sys
from pathlib import Path
from gtts import gTTS
here = Path(__file__).parent
out = here / 'work' / 'audio'; out.mkdir(parents=True, exist_ok=True)
text = json.loads((here / 'narration.json').read_text())
dur = {}
for k, t in text.items():
    raw = out / f'{k}.raw.mp3'; fin = out / f'{k}.mp3'
    if not fin.exists():
        gTTS(t, lang='id', tld='co.id').save(str(raw))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(raw),'-filter:a','atempo=1.1,loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-ac','1',str(fin)],check=True)
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(fin)]))
    dur[k] = round(d, 3); print(k, dur[k])
(here / 'work' / 'durations.json').write_text(json.dumps(dur, indent=1))
print('total', round(sum(dur.values()), 1))
