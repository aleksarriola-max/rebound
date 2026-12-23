"""FLARE custom aggregator: each skin type's number is averaged by how many people OF THAT TYPE a clinic saw.
Plain FedAvg weighs every number by the clinic's whole size, so clinics that never saw a skin type still vote "no change" on it."""
import numpy as np
from nvflare.apis.fl_constant import FLMetaKey
from nvflare.app_common.abstract.fl_model import FLModel, ParamsType
from nvflare.app_common.aggregators.model_aggregator import ModelAggregator

class ByPeople(ModelAggregator):
    def __init__(self): super().__init__(); self.reset_stats()
    def reset_stats(self): self.got = []
    def accept_model(self, model): self.got.append((model.params, np.array(model.meta["seen"], float), float(model.meta[FLMetaKey.NUM_STEPS_CURRENT_ROUND])))
    def aggregate_model(self):
        n = sum(x[2] for x in self.got); s = sum(x[1] for x in self.got)
        key = next(iter(self.got[0][0])); d = [(np.asarray(p[key]), c, k) for p, c, k in self.got]
        return FLModel(params={key: np.r_[sum(x[:4] * k for x, _, k in d) / n, sum(x[4:] * c for x, c, _ in d) / np.maximum(s, 1)]}, params_type=ParamsType.DIFF)
