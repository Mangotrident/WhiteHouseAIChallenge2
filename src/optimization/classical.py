import networkx as nx
from typing import List
from src.optimization.solver import RouteOptimizer

class ClassicalRouter(RouteOptimizer):
    def find_optimal_path(self, source_id: int, target_id: int) -> List[int]:
        try:
            # Uses the dynamic 'weight' attribute calculated by GraphManager
            # which already includes Risk factors.
            path = nx.shortest_path(self.gm.graph, source=source_id, target=target_id, weight='weight')
            return path
        except nx.NetworkXNoPath:
            return []
