"""The same arithmetic as the FLARE jobs, without FLARE, to cover many more invented worlds. Checked against FLARE in MEDIDO.md.
python nvidia/mirror.py  -> table"""
import json, sys
import numpy as np
from world import off, start, train, world
def fit(arm, spread, seed, clinics, rounds=20, percentile=10, gamma=0.01):
    d = world(seed, spread, clinics); w = start(); n = np.array([len(x[0]) for x in d], float)
    seen = np.array([[len(x[0])] + [(x[0] == g).sum() for g in (1, 2)] for x in d], float)
    for _ in range(rounds):
        D = np.array([train(w, x) - w for x in d])
        if arm == "filter":  # nvflare PercentilePrivacy
            q = D / n[:, None]; cut = np.percentile(np.abs(q), percentile, axis=1)[:, None]; q[(q > -cut) & (q < cut)] = 0; D = np.clip(q, -gamma, gamma) * n[:, None]
        a = (D * n[:, None]).sum(0) / n.sum()
        if arm == "people": a[4:] = (D[:, 4:] * seen).sum(0) / np.maximum(seen.sum(0), 1)
        w = w + a
    return off(w)
def alone(spread, seed, clinics, rounds=20):
    """Each clinic by itself: the mean error over clinics."""
    r = []
    for x in world(seed, spread, clinics):
        w = start()
        for _ in range(rounds): w = train(w, x)
        r.append(off(w))
    return np.mean(r, 0).tolist()
if __name__ == "__main__":
    W = range(1001, 1201); out = []
    def row(arm, spread, C):
        e = np.array([alone(spread, s, C) if arm == "alone" else fit(arm, spread, s, C) for s in W]); m = e.mean(0)
        out.append({"arm": arm, "spread": spread, "clinics": C, "worlds": len(W), "off": m.round(3).tolist(), "p90_VI": round(float(np.percentile(e[:, 2], 90)), 3)}); print(json.dumps(out[-1]), flush=True)
    for C in (6, 12, 24, 48, 96):
        for a in ("plain", "people"): row(a, 3, C)
    for sp in (12, 6, 3, 1):
        for a in ("plain", "people", "filter"): row(a, sp, 12)
    row("alone", 3, 12)
    json.dump(out, open("mirror.json", "w"))
