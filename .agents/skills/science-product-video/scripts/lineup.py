"""Persistent round robin, voice-aware scene plans and duplication checks."""

import hashlib
from difflib import SequenceMatcher

from sequence import library, norm
from choreography import rhythm, script


def fingerprint(*parts):
    return hashlib.sha256(repr(parts).encode()).hexdigest()


def assign(history, text, product=None):
    profiles = library()
    recent = [it["actor"] for it in history if it.get("product") == product and it["actor"] in profiles]
    blocked = set(recent[-(len(profiles) - 1) :]) if len(profiles) > 1 else set()
    choices = [p for p in profiles.values() if p["id"] not in blocked]
    # Prioritize the product rotation, then the least recently used cast across products.
    last = {it["actor"]: i for i, it in enumerate(history)}
    tokens = " " + " ".join(norm(text)) + " "
    return max(
        choices, key=lambda p: (-last.get(p["id"], -1), sum((" " + k + " ") in tokens for k in p["match"]))
    )


def signature(plan):
    fields = ("stage", "place", "side", "move", "fraction", "mood", "view")
    if plan.get("version",1) >= 6:
        fields = ("camera", "place", "side", "move", "pose", "event", "transition", "mood")
    return fingerprint([tuple(s.get(k) for k in fields) for s in plan["scenes"]])


def direction(words, duration, history, product=None):
    text = " ".join(norm(" ".join(w["w"] for w in words)))
    profile = assign(history, text, product)
    matches = []
    for past in history:
        before = past.get("text", "")
        if before:
            ratio = SequenceMatcher(None, before.split(), text.split(), autojunk=False)
            if ratio.real_quick_ratio() >= 0.86 and ratio.quick_ratio() >= 0.86 and ratio.ratio() >= 0.86:
                matches.append(past["name"])
    seen = {row.get("layout") for row in history[-10:]}
    ranked = []
    for trial in range(24):
        plan = script(words, duration, profile, len(history), trial)
        if signature(plan) in seen:
            continue
        seq = rhythm(plan)
        # Keep voice-critical actions, prefer a different hook, ending and camera order.
        penalty = 0
        for row in history[-10:]:
            old = row.get("rhythm")
            if old:
                penalty += (seq[0] == old[0]) + (seq[-1] == old[-1]) + 25 * (seq == old)
        ranked.append((penalty, trial, plan))
        if not penalty:
            break
    if not ranked:
        # A one-beat recording can exhaust every relevant view. Keep the voice and flag the repeat.
        ranked.append((0, 0, script(words, duration, profile, len(history))))
    plan = min(ranked)[2]
    return (
        plan,
        profile,
        {
            "actor": profile["id"],
            "text": text,
            "similar": matches,
            "layout": signature(plan),
            "rhythm": rhythm(plan),
            "similarShots": [r["name"] for r in history[-10:] if r.get("rhythm") == rhythm(plan)],
            "product": product,
            "cycle": 1 + sum(row.get("product") == product for row in history) // len(library()),
        },
    )
