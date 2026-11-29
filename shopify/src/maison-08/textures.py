"""Generate the repeatable limestone, wood and textile albedo maps."""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image

SIZE = 512
rng = np.random.default_rng(8)


def field(width, height):
    noise = rng.integers(0, 256, (height, width), dtype=np.uint8)
    tiles = np.tile(noise, (3, 3))
    enlarged = Image.fromarray(tiles).resize((SIZE*3, SIZE*3), Image.Resampling.BICUBIC)
    return np.asarray(enlarged, dtype=np.float32)[SIZE:SIZE*2, SIZE:SIZE*2] / 255 - .5


def write(path, name, rgb, level):
    pixels = np.clip(np.asarray(rgb)[None, None, :] * (1 + level[:, :, None]), 0, 255).astype(np.uint8)
    Image.fromarray(pixels).save(path / f'{name}.jpg', quality=85, optimize=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    path = parser.parse_args().output
    path.mkdir(parents=True, exist_ok=True)

    y, x = np.mgrid[:SIZE, :SIZE] / SIZE
    drift = .028*np.sin(2*np.pi*y) + .015*np.cos(4*np.pi*y + 6*x)
    grain = (.09*np.sin(2*np.pi*27*(x + drift))
             + .06*np.sin(2*np.pi*49*(x + drift))
             + .12*field(63, 4) + .23*field(11, 3) + .03*field(256, 200))
    pores = rng.random((SIZE, SIZE)) < .03
    stone = (.24*field(12, 9) + .12*field(44, 33) + .13*field(176, 150)
             + .055*np.sin(2*np.pi*11*(y+.035*np.sin(2*np.pi*x))) - pores*.18)
    fabric = (.12*field(190, 191) + .11*field(255, 257) + .12*field(22, 21)
              + .045*np.cos(2*np.pi*128*x)*np.cos(2*np.pi*128*y))
    write(path, 'walnut', (103, 63, 35), grain)
    write(path, 'teak', (143, 100, 59), grain*.82)
    write(path, 'limestone', (168, 136, 106), stone)
    write(path, 'plaster', (189, 160, 127), stone*.65)
    write(path, 'boucle', (219, 195, 161), fabric)
    write(path, 'linen', (188, 163, 132), fabric*.8)
    write(path, 'wool', (160, 136, 106), fabric*1.4)
