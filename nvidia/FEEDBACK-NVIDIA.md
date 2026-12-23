# Notes for the NVIDIA FLARE team (written, not sent; the owner of this repository decides)
FLARE 2.9.2, Python 3.13, CPU, simulator, `NumpyFedAvgRecipe`.

## 0. `add_client_output_filter(filter)` crashes when `tasks` is left out
- **Steps:**
```python
from nvflare.app_common.filters.percentile_privacy import PercentilePrivacy
from nvflare.app_common.np.recipes.fedavg import NumpyFedAvgRecipe
open("client.py", "w").close()
r = NumpyFedAvgRecipe(name="x", model=[1.0], min_clients=2, num_rounds=1, train_script="client.py")
r.add_client_output_filter(PercentilePrivacy())   # TypeError: 'NoneType' object is not iterable
```
- **Expected:** the signature says `tasks: Optional[List[str]] = None`.
- **Got:** `base_app_config.py`, `_add_task_filter`, does `set(tasks)` on `None`. With `tasks=["train"]` it works. **Already fixed by NVIDIA** on their main branch (see #5778 and #5923), so there is nothing to report; release 2.9.2 of Dec 22, 2026 still has it.
- **Who it hurts:** anyone adding a privacy filter for the first time.
- **Until the next release:** pass `tasks=["train"]`.

## 1. Averaging by site size starves a parameter that few sites can train
- **Steps:** `python nvidia/run.py plain 3 1 6`, then `... 12`, then `... 24`. The same 36 people with one skin type stay in the same 3 sites; other sites join.
- **Expected:** more sites, no harm to anyone.
- **Got:** the parameter for that group learns more slowly with every site that joins, because sites that never saw it send a change of 0 with full weight. The overall error already looks finished.
- **It is slowness, not a wrong end point:** with 200 rounds instead of 20 the gap closes. This is a known kind of problem in federated learning. What may be useful is how invisible it is in the default metrics.
- **What we did:** a 15-line `ModelAggregator` (`by_people.py`) that weighs each number by the people behind it.
- **Suggestion:** a per-parameter weight in the built-in aggregator, or a line in the FedAvg docs about parameters that some sites cannot train.

## 2. `PercentilePrivacy` defaults hit the same group hardest
- **Steps:** `python nvidia/run.py filter 3 1 12` against `plain 3 1 12`.
- **Got:** with the defaults (percentile 10, gamma 0.01) the error for the rare group grows several times; for the common group it barely moves. The clip is per step of the whole site, so a change that comes from few people is cut first.
- **Suggestion:** say in the docs that gamma needs choosing per problem, and show error by group in the example.

## 3. Small friction
- `NumpyFedAvgRecipe(model={"a": ..., "b": ...})` fails with "Dict model config must have 'class_path'". A dictionary of arrays is a natural model for NumPy; we had to pack everything into one array.
- With `num_threads` below the number of sites, 2 rounds with 12 sites took 31 s on 2 cores; one thread per site ran 20 rounds in 63 s.
