"""One clinic. Runs inside NVIDIA FLARE (Client API). Its people never leave this file: only the change in the numbers does."""
import argparse, os, sys
import numpy as np
import nvflare.client as flare
a = argparse.ArgumentParser(); a.add_argument("--seed", type=int); a.add_argument("--spread", type=int); a.add_argument("--clinics", type=int); a.add_argument("--home"); a = a.parse_args()
sys.path.insert(0, a.home)
from world import world, train
flare.init(); me = int(flare.get_site_name().split("-")[1]) - 1; data = world(a.seed, a.spread, a.clinics)[me]
seen = [len(data[0])] + [int((data[0] == g).sum()) for g in (1, 2)]
while flare.is_running():
    m = flare.receive(); k = next(iter(m.params)); w0 = np.array(m.params[k], dtype=float); w = train(w0, data)
    flare.send(flare.FLModel(params={k: w - w0}, params_type=flare.ParamsType.DIFF, meta={"NUM_STEPS_CURRENT_ROUND": len(data[0]), "seen": seen}))
