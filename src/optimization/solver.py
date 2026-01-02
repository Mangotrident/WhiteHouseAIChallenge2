from abc import ABC, abstractmethod
from typing import List, Tuple
from src.graph.manager import GraphManager

class RouteOptimizer(ABC):
    def __init__(self, graph_manager: GraphManager):
        self.gm = graph_manager

    @abstractmethod
    def find_optimal_path(self, source_id: int, target_id: int) -> List[int]:
        """Returns ordered list of node IDs representing the path."""
        pass
