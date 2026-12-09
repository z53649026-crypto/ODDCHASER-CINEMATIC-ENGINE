#!/usr/bin/env python3
"""Reusable video QA: python3 tools/video_qa.py video.mp4 [outdir]
Checks: stream facts, duplicate/frozen frames, unintended flicker outliers, motion per 5 s, and writes a 1-frame-per-second contact sheet."""
import sys, subprocess, os, json
import numpy as np
from PIL import Image, ImageDraw
v = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else '.'
os.makedirs(out, exist_ok=True)
info = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration', '-of', 'json', v]))
print(json.dumps(info))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', 'scale=160:90,format=gray', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], capture_output=True).stdout
n = len(raw) // (160 * 90); f = np.frombuffer(raw[:n * 160 * 90], dtype=np.uint8).reshape(n, 90, 160).astype(np.int16)
d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
a = np.abs(f[1:-1] - f[:-2]).mean(axis=(1, 2)); b = np.abs(f[1:-1] - f[2:]).mean(axis=(1, 2)); c = np.abs(f[2:] - f[:-2]).mean(axis=(1, 2))
fl = (np.where((a > 8) & (b > 8) & (c < a * 0.5))[0] + 1).tolist()
fps = 60
print('frames', n, '| duplicate frames', int((d < 0.02).sum()), '| flicker outliers', [round(x / fps, 2) for x in fl])
for s in range(0, n - 1, 5 * fps): print(f'  {s // fps:>3}s motion {d[s:s + 5 * fps].mean():.2f} dups {int((d[s:s + 5 * fps] < 0.02).sum())}')
secs = int(n / fps); ims = []
for t in range(secs):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t + 0.5), '-i', v, '-frames:v', '1', '-vf', 'scale=384:216', '/tmp/_q.png'])
    im = Image.open('/tmp/_q.png').convert('RGB'); ImageDraw.Draw(im).text((6, 4), f'{t + 0.5:.1f}s', fill=(255, 255, 0)); ims.append(im.copy())
cols = 6; rows = (len(ims) + cols - 1) // cols; m = Image.new('RGB', (384 * cols, 216 * rows))
for i, im in enumerate(ims): m.paste(im, ((i % cols) * 384, (i // cols) * 216))
m.save(os.path.join(out, 'contact_1fps.png')); print('wrote', os.path.join(out, 'contact_1fps.png'))
