"""python nvidia/run.py ARM SPREAD SEED [CLINICS]  -> one real NVIDIA FLARE job, one line of JSON.   ARM: plain | filter | people"""
import glob, json, os, sys, time
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from world import CLINICS, off, start, train, world
arm, spread, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); C = int(sys.argv[4]) if len(sys.argv) > 4 else CLINICS; R = int(os.environ.get("ROUNDS", 20))
from nvflare.apis.dxo import DataKind
from nvflare.app_common.filters.percentile_privacy import PercentilePrivacy
from nvflare.app_common.np.recipes.fedavg import NumpyFedAvgRecipe
from nvflare.client.config import TransferType
from nvflare.recipe import SimEnv
kw = {}
if arm == "people":
    from by_people import ByPeople
    kw["aggregator"] = ByPeople()
name = f"{arm}-{spread}-{seed}-{C}"
rec = NumpyFedAvgRecipe(name=name, model=start(), min_clients=C, num_rounds=R, train_script=f"{H}/client.py", train_args=f"--seed {seed} --spread {spread} --clinics {C} --home {H}", aggregator_data_kind=DataKind.WEIGHT_DIFF, params_transfer_type=TransferType.DIFF, **kw)
if arm == "filter": rec.add_client_output_filter(PercentilePrivacy(), tasks=["train"])  # NVIDIA's defaults: percentile 10, gamma 0.01
t = time.time(); run = rec.execute(SimEnv(num_clients=C, num_threads=C, workspace_root="/tmp/nv/ws")); res = run.get_result()
f = [x for x in glob.glob(f"/tmp/nv/ws/{name}/**/*", recursive=True) if x.endswith((".npy", ".npz")) or "FL_global" in x]
print("FILES", res, f, file=sys.stderr)
w = np.load([x for x in f if x.endswith("server.npy")][0])
print(json.dumps({"arm": arm, "spread": spread, "clinics": C, "seed": seed, "off": off(w), "sec": round(time.time() - t, 1)}))
