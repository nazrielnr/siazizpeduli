"""Musik latar ceria (sintesis sendiri, tanpa hak cipta): arpeggio marimba pentatonik + bass lembut."""
import numpy as np, wave, sys
SR = 44100; dur = float(sys.argv[1]); out = sys.argv[2]
n = int(SR * dur); y = np.zeros(n)
bpm = 112; beat = 60 / bpm
# C mayor pentatonik, progresi C - Am - F - G
chords = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]
def f(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(freq, t0, length=0.5, amp=0.25):
    i0 = int(t0 * SR); L = int(length * SR)
    if i0 >= n: return
    t = np.arange(min(L, n - i0)) / SR
    env = np.exp(-t * 7) * (1 - np.exp(-t * 400))
    s = np.sin(2 * np.pi * freq * t) + .35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14) + .15 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 25)
    y[i0:i0 + len(t)] += amp * env * s
pat = [0, 1, 2, 3, 2, 1, 2, 3]
step = beat / 2; bar = beat * 4; k = 0
t = 0.0
while t < dur:
    ch = chords[int(t // bar) % 4]
    for j, p in enumerate(pat):
        pluck(f(ch[p]), t + j * step, .45, .22 if j % 2 == 0 else .15)
    pluck(f(ch[0] - 24), t, 1.4, .3); pluck(f(ch[0] - 12), t + 2 * beat, 1.0, .2)
    t += bar
y = y / np.max(np.abs(y)) * 0.8
fade = int(SR * 2); y[-fade:] *= np.linspace(1, 0, fade)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
