"""Prepare the 2K display panoramas from the licensed linear HDR sources."""
import sys
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

directory, destination = map(Path, sys.argv[1:3])
for name in ('signature', 'riviera'):
    source = directory / f'{name}.hdr'
    decoded = subprocess.check_output(['ffmpeg','-v','error','-i',str(source),'-frames:v','1','-vf','scale=2048:1024','-pix_fmt','gbrpf32le','-f','rawvideo','-'])
    rgb = np.frombuffer(decoded, dtype='<f4').reshape(3,1024,2048)[[2,0,1]].transpose(1,2,0)
    sample = np.maximum(rgb,0) * (0.72 if name == 'signature' else 0.80)
    sample *= np.array([1.12, .985, .91],dtype=np.float32)
    sample = np.clip((sample * (2.51 * sample + 0.03)) / (sample * (2.43 * sample + 0.59) + 0.14), 0, 1)
    sample = np.where(sample < .0031308, sample * 12.92, 1.055 * sample ** (1/2.4) - .055)
    Image.fromarray((sample * 255).astype('uint8'),'RGB').save(destination / f'{name}-panorama.webp',quality=89,method=6)
