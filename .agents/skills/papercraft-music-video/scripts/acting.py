"""Pose authoring in square pixels. Angles follow PIL's counterclockwise sign."""

import itertools
from math import atan2, cos, degrees, hypot, radians, sin, sqrt


def track(t, keys):
    """Smoothly interpolate (seconds, value) pairs. Hold outside the shot."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (a, x), (b, y) in itertools.pairwise(keys):
        if b <= a:
            raise ValueError("Keys must increase")
        if t <= b:
            u = (t - a) / (b - a)
            return x + (y - x) * u * u * (3 - 2 * u)
    return keys[-1][1]


def reaction(at, frames=5, fps=30):
    return round(at + frames / fps, 6)


def rotate(v, angle):
    x, y = v
    a = radians(angle)
    return x * cos(a) + y * sin(a), y * cos(a) - x * sin(a)


def add(p, q):
    return p[0] + q[0], p[1] + q[1]


def reach(origin, target, upper, lower, bend=1):
    """Two-bone IK. Return absolute sprite angles and reachable joint positions.
    upper/lower are vectors from each pivot to the next pin at zero rotation.
    Clamp unreachable goals without stretching the artwork.
    """
    x, y = target[0] - origin[0], target[1] - origin[1]
    a, b = hypot(*upper), hypot(*lower)
    if min(a, b) <= 0 or bend not in (-1, 1):
        raise ValueError("Invalid chain")
    d = max(abs(a - b), min(a + b, hypot(x, y)))
    ux, uy = (x / hypot(x, y), y / hypot(x, y)) if x or y else (0, 1)
    along = (d * d + a * a - b * b) / (2 * d) if d else 0
    h = bend * sqrt(max(0, a * a - along * along))
    elbow = (along * ux - h * uy, along * uy + h * ux)
    wrist = (d * ux, d * uy)

    def angle(v, w):
        return (degrees(atan2(v[1], v[0]) - atan2(w[1], w[0])) + 180) % 360 - 180

    return (
        angle(upper, elbow),
        angle(lower, (wrist[0] - elbow[0], wrist[1] - elbow[1])),
        add(origin, elbow),
        add(origin, wrist),
    )


def plant(scene, point, start, end, px=4):
    """Measure the entire support interval against its first visible sample."""
    scene.setdefault("checks", []).append(
        {"point": point, "lock": True, "from": start, "until": end, "px": px}
    )


def bake(layer, samples):
    """Bake sampled world poses to ordinary timeline keys, unwrapping rotations."""
    first, *rest = samples
    if first[0] != 0:
        raise ValueError("Expected pose at t=0")
    layer.update(first[1])
    layer["keys"] = []
    angle = layer.get("angle", 0)
    for t, pose in rest:
        row = dict(t=t, ease="linear", **pose)
        if "angle" in row:
            angle += (row["angle"] - angle + 180) % 360 - 180
            row["angle"] = angle
        layer["keys"].append(row)


# opening, brow lift, inner brow slope, smile, mouth opening, blush, gaze down
EMOTIONS = {
    "yawn": (0, 0.65, 0.5, 0.05, 1, 0.25, 0),
    "listen": (1, 0, 0, 0.35, 0, 0.2, 0),
    "startle": (1.08, 1, 0, 0, 0.85, 0.25, 0),
    "shy": (0.78, 0.15, 0.55, 0.55, 0, 0.95, 0.55),
    "worry": (0.88, 0.15, 1, -0.82, 0, 0.15, 0.65),
    "relief": (0.04, 0.12, 0.35, 0.45, 0, 0.6, 0.22),
    "laugh": (0, 0.6, 0, 1, 1, 0.95, 0),
    "bright": (1, 0.48, 0.1, 0.94, 0.48, 0.72, 0),
    "mischief": (0.79, -0.3, -0.6, 0.8, 0, 0.45, 0),
    "lost": (0.67, -0.1, 0.85, -0.55, 0.2, 0.08, 1),
}


def expression_at(t, beats):
    """Stagger the gaze, lids, brows, mouth and cheeks relative to head beats."""
    return tuple(
        track(t - delay, [(at, EMOTIONS[name][i]) for at, name in beats])
        for i, delay in enumerate((0, -0.04, -0.04, 0.055, 0.055, 0.12, -0.09))
    )
