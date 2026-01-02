import networkx as nx
from typing import List, Dict, Set
from src.data.schema import SimulationState, Node, TransmissionLine, NodeType
from src.config import CONFIG

class GraphManager:
    def __init__(self, state: SimulationState):
        self.state = state
        self.graph = nx.DiGraph()
        self.build_graph()

    def build_graph(self):
        """Constructs or reconstructs the NetworkX graph from SimulationState."""
        self.graph.clear()
        
        # Add Nodes
        for node in self.state.nodes:
            if node.active:
                self.graph.add_node(
                    node.id, 
                    type=node.type,
                    lat=node.lat,
                    lon=node.lon,
                    base_load=node.base_load_mw,
                    risk_score=node.risk_score,
                    is_critical=node.is_critical
                )
        
        # Add Edges
        for edge in self.state.edges:
            if edge.active and edge.source in self.graph and edge.target in self.graph:
                # Add bi-directional edges for transmission lines
                # Weight calculation can be dynamic later
                weight = self._calculate_weight(edge)
                
                self.graph.add_edge(edge.source, edge.target, 
                                    weight=weight, 
                                    capacity=edge.capacity_mw, 
                                    resistance=edge.base_resistance,
                                    id=edge.id)
                self.graph.add_edge(edge.target, edge.source, 
                                    weight=weight, 
                                    capacity=edge.capacity_mw, 
                                    resistance=edge.base_resistance,
                                    id=edge.id)

    def _calculate_weight(self, edge: TransmissionLine) -> float:
        """
        Calculates dynamic edge weight (cost) for routing.
        Higher weight = less desirable path.
        Factors: Distance (resistance) + Risk of connected nodes.
        """
        source_node = next(n for n in self.state.nodes if n.id == edge.source)
        target_node = next(n for n in self.state.nodes if n.id == edge.target)
        
        avg_risk = (source_node.risk_score + target_node.risk_score) / 2.0
        
        # Cost function: Base Resistance * (1 + Risk Factor)
        # If risk is high, the "effective distance" increases significantly
        risk_penalty = 1.0 + (avg_risk * CONFIG.WEIGHT_FIRE_RISK * 5.0) 
        
        return edge.base_resistance * risk_penalty

    def simulate_failure(self, node_ids: List[int]) -> List[int]:
        """
        Deactivates nodes and returns a list of resulting disconnected components or blacked-out nodes.
        Returns: List of node IDs that are now unreachable from any Power Plant.
        """
        # Deactivate in state
        for nid in node_ids:
            for n in self.state.nodes:
                if n.id == nid:
                    n.active = False
                    break
        
        # Rebuild graph
        self.build_graph()
        
        # Check connectivity
        # Find all power plants
        power_plants = [n.id for n in self.state.nodes if n.type == NodeType.POWER_PLANT and n.active]
        
        if not power_plants:
            # Total blackout
            return [n.id for n in self.state.nodes if n.active]
            
        # Find all reachable nodes from any power plant
        reachable = set()
        for pp in power_plants:
            if pp in self.graph:
                try:
                    # In a directed graph, we check reachability
                    # BFS from source
                    descendants = nx.descendants(self.graph, pp)
                    reachable.add(pp)
                    reachable.update(descendants)
                except Exception:
                    pass
                    
        # Identify active nodes that are NOT reachable (Blacked out)
        blackout_nodes = []
        for n in self.state.nodes:
            if n.active and n.id not in reachable:
                blackout_nodes.append(n.id)
                
        return blackout_nodes

    def get_critical_facility_status(self) -> Dict[str, bool]:
        """Returns map of Critical Facility Name -> Online Status"""
        status = {}
        # Recalculate reachability (or cache it)
        power_plants = [n.id for n in self.state.nodes if n.type == NodeType.POWER_PLANT and n.active]
        reachable = set()
        for pp in power_plants:
             if pp in self.graph:
                reachable.add(pp)
                reachable.update(nx.descendants(self.graph, pp))

        for n in self.state.nodes:
            if n.is_critical:
                is_online = n.active and (n.id in reachable)
                status[n.name] = is_online
        return status
