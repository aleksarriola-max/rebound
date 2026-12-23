"""Invented recoveries. y = days until skin settles = procedure + skin type + noise. Not clinical data."""
import numpy as np
GROUPS, PROCS = ["I-III", "IV-V", "VI"], ["Microneedling", "Fractional laser", "Chemical peel", "Injectable"]
TRUE_P, TRUE_G = np.array([14.0, 21.0, 24.0, 9.0]), np.array([0.0, 3.0, 7.0])
CLINICS, VI_PEOPLE, NOISE, LR = 12, 36, 4.0, 0.05

def world(seed, spread, clinics=CLINICS):
    """`clinics` clinics. The same 36 people with type VI, seen by `spread` of the clinics."""
    r = np.random.default_rng(seed); out = []
    for c in range(clinics):
        n = int(r.integers(40, 70)); g = (r.random(n) < 0.3).astype(int)
        vi = VI_PEOPLE // spread if c < spread else 0
        g = np.r_[g, np.full(vi, 2)]; p = r.integers(0, 4, len(g)); y = TRUE_P[p] + TRUE_G[g] + r.normal(0, NOISE, len(g))
        k = r.permutation(len(g)); out.append((g[k], p[k], y[k]))
    return out

# w = 7 numbers: 4 procedures, then 3 skin types
def train(w, data):
    """One local pass, one person per step. Skin type I-III is the reference, so its own row stays 0."""
    w = np.array(w, float); wp, wg = w[:4], w[4:]
    for g, p, y in zip(*data):
        e = y - wp[p] - wg[g]; wp[p] += LR * e
        if g: wg[g] += LR * e
    return w

def start(): return np.r_[np.full(4, 17.0), np.zeros(3)]

def off(w):
    """Days off, per skin type, averaged over procedures."""
    return [float(np.mean(np.abs((w[:4] + w[4 + g]) - (TRUE_P + TRUE_G[g])))) for g in range(3)]
