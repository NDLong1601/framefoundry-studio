"""Build ordinary timeline layers for joint chains, face decals and held props."""


def pin(child, parent, anchor, follow=True):
    child["attach"] = [parent, *anchor]
    child["follow"] = follow
    return child


def limb(root, segments):
    """Each segment supplies a layer and the parent joint in normalized image space."""
    chain = [root]
    for layer, anchor in segments:
        chain.append(pin(layer, chain[-1]["id"], anchor))
    return chain


def grasp(scene, hand, grip, prop, handle, follow=False):
    prop["pivot"] = handle
    pin(prop, hand, grip, follow)
    scene["checks"].append(
        {"point": [hand, *grip], "match": [prop["id"], *handle], "px": 3}
    )
    return prop


def protect(scene, layer, points, obstacles, kind="face"):
    for point in points:
        scene["checks"].append(
            {"point": [layer, *point], "avoid": obstacles, "kind": kind}
        )


def expression(head, features, beats):
    """Features map names to (layer, anchor). Beat times are local to the shot."""
    layers = []
    for name, (layer, anchor) in features.items():
        layer["keys"] = [
            {"t": time, **channels[name]}
            for time, channels in beats
            if name in channels
        ]
        layers.append(pin(layer, head, anchor))
    return layers


def beat(scene, cue, word, offset=0):
    """Translate a syllable index to local time, allowing anticipation."""
    t = cue["words"][word] + offset - scene["start"]
    if not 0 <= t <= scene["end"] - scene["start"]:
        raise ValueError(f"Mốc từ ngoài cảnh {scene['start']}")
    return round(t, 6)
