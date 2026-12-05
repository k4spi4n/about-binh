"""Paints public/nebula.jpg, the galaxy band behind Acts II to V.

Emission only on black (the video adds it with mix-blend-mode: screen):
domain-warped clouds along a wavering band, magenta filaments, teal wisps
in the outskirts, a warm core, dust lanes, and the band's own star clouds.
Run: python scripts/paint-nebula.py
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

W, H = 3200, 1800
f32 = np.float32


def noise(beta, seed):
    """Power-law (fractal) noise, zero mean, unit deviation."""
    r = np.random.default_rng(seed)
    F = np.fft.rfft2(r.standard_normal((H, W)).astype(f32))
    ky = np.fft.fftfreq(H)[:, None]
    kx = np.fft.rfftfreq(W)[None, :]
    k = np.sqrt(kx**2 + ky**2)
    k[0, 0] = 1
    F *= (k ** (-beta / 2)).astype(f32)
    F[0, 0] = 0
    n = np.fft.irfft2(F, s=(H, W)).astype(f32)
    return (n - n.mean()) / n.std()


def warp(n, dx, dy):
    yy, xx = np.mgrid[0:H, 0:W].astype(f32)
    return map_coordinates(n, [yy + dy, xx + dx], order=1, mode="wrap").astype(f32)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


yy, xx = np.mgrid[0:H, 0:W].astype(f32)
X = (xx - W / 2) / H
Y = (yy - H / 2) / H

wx, wy = noise(3.4, 1) * 70, noise(3.4, 2) * 70
big = noise(3.6, 3)
across = Y + 0.045 * big + 0.03 * np.sin(X * 2.3)
band = np.exp(-((across / 0.105) ** 2))
halo = np.exp(-((across / 0.27) ** 2))
core = np.exp(-(((X + 0.32) / 0.38) ** 2) - (across / 0.075) ** 2)

cl = warp(noise(3.0, 4), wx, wy)
cl = np.exp(0.85 * cl)
cl /= np.percentile(cl, 99.5)
fil = 1 - np.abs(warp(noise(2.85, 5), wx * 1.4, wy * 1.4))
fil = np.clip(fil, 0, 1) ** 5
wisp = 1 - np.abs(warp(noise(2.9, 6), wy, wx))
wisp = np.clip(wisp, 0, 1) ** 5
tint = warp(noise(3.8, 7), wx, wy)  # where filaments go magenta vs violet
fine = warp(noise(2.6, 8), wx * 0.5, wy * 0.5)

lane = np.exp(-(((across - 0.012 + 0.03 * warp(noise(3.3, 9), wx, wy)) / 0.022) ** 2))
lane = gaussian_filter(lane * (0.6 + 0.4 * smooth(warp(noise(3.0, 12), wx, wy) * 0.7 + 0.5)), 3)
dust = gaussian_filter(smooth((1 - np.abs(warp(noise(2.9, 10), wx, wy)) - 0.88) / 0.1), 2) * smooth(band * 1.6)

c = lambda *rgb: np.array(rgb, f32)[None, None, :] / 255
E = (
    halo[..., None] * (0.16 + 0.12 * cl[..., None]) * c(46, 52, 170)
    + (band * cl ** 1.5)[..., None] * 1.05 * c(128, 88, 255)
    + (band ** 0.6 * fil * smooth(tint * 0.8 + 0.5))[..., None] * 1.5 * c(255, 72, 190)
    + (band ** 0.6 * fil * smooth(0.5 - tint * 0.8))[..., None] * 1.1 * c(160, 120, 255)
    + (halo * (1 - band) * wisp * smooth(big * 0.6 + 0.5))[..., None] * 0.9 * c(48, 196, 255)
    + core[..., None] * 0.95 * c(255, 190, 222)
    + (smooth((fine - 2.0) / 1.2) * band * cl)[..., None] * 1.6 * c(255, 170, 225)
)
E *= ((1 - 0.9 * np.clip(lane, 0, 1)) * (1 - 0.7 * dust))[..., None]

# The band's own star clouds: crisp pixels, crowding where the band is bright
r = np.random.default_rng(11)
density = (band ** 1.5 * (0.35 + cl) * (1 - 0.8 * lane) + 0.012).ravel()
density /= density.sum()
for n, lo, hi, blur in ((45000, 0.04, 0.4, 0.55), (2200, 0.3, 1.0, 0.9), (160, 0.8, 2.4, 1.5)):
    idx = r.choice(H * W, size=n, p=density)
    S = np.zeros(H * W, f32)
    np.add.at(S, idx, (lo + (hi - lo) * r.random(n) ** 3).astype(f32))
    S = gaussian_filter(S.reshape(H, W), blur) * (2 * np.pi * blur * blur)
    warm = smooth(gaussian_filter(r.random((H, W)).astype(f32), 2) * 6 - 2.6)
    E += S[..., None] * (c(214, 222, 255) * (1 - warm[..., None]) + c(255, 222, 200) * warm[..., None])

# Filmic tone curve, then a soft border so the texture never shows an edge
E = 1 - np.exp(-E * 1.15)
edge = smooth(np.minimum(xx, W - 1 - xx) / (W * 0.13)) * smooth(np.minimum(yy, H - 1 - yy) / (H * 0.13))
E *= edge[..., None]
lum = E.mean(-1, keepdims=True)
E = lum + (E - lum) * 1.25  # a little more colour than the tone curve leaves
img = (np.clip(E, 0, 1) ** (1 / 1.1) * 255).astype(np.uint8)
Image.fromarray(img).save("public/nebula.jpg", quality=92, optimize=True)
print("public/nebula.jpg", img.shape)
