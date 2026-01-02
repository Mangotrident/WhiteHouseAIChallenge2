import random
import numpy as np
import networkx as nx
from typing import List, Tuple
from src.config import CONFIG
from src.data.schema import Node, NodeType, TransmissionLine, SimulationState

class GridGenerator:
    def __init__(self):
        self.config = CONFIG

    def generate_random_coordinates(self) -> Tuple[float, float]:
        # Simple random scatter around center
        lat_offset = (random.random() - 0.5) * (self.config.AREA_SIZE_KM / 111.0)
        lon_offset = (random.random() - 0.5) * (self.config.AREA_SIZE_KM / (111.0 * np.cos(np.radians(self.config.MAP_CENTER_LAT))))
        return (self.config.MAP_CENTER_LAT + lat_offset, self.config.MAP_CENTER_LON + lon_offset)

    def generate_synthetic_grid(self) -> SimulationState:
        nodes = []
        node_id_counter = 0

        # 1. Create Power Plants
        for i in range(self.config.NUM_POWER_PLANTS):
            lat, lon = self.generate_random_coordinates()
            nodes.append(Node(
                id=node_id_counter,
                type=NodeType.POWER_PLANT,
                lat=lat,
                lon=lon,
                name=f"Plant_{i}",
                is_critical=True,
                base_load_mw=0.0 # Source, not load
            ))
            node_id_counter += 1

        # 2. Create Substations
        for i in range(self.config.NUM_SUBSTATIONS):
            lat, lon = self.generate_random_coordinates()
            nodes.append(Node(
                id=node_id_counter,
                type=NodeType.SUBSTATION,
                lat=lat,
                lon=lon,
                name=f"Substation_{i}",
                base_load_mw=random.uniform(5.0, 20.0),
                is_critical=False
            ))
            node_id_counter += 1

        # 3. Create Critical Facilities (Hospitals)
        for i in range(self.config.NUM_HOSPITALS):
            lat, lon = self.generate_random_coordinates()
            nodes.append(Node(
                id=node_id_counter,
                type=NodeType.HOSPITAL,
                lat=lat,
                lon=lon,
                name=f"Hospital_{i}",
                base_load_mw=random.uniform(2.0, 5.0),
                is_critical=True
            ))
            node_id_counter += 1

        # 4. Generate Edges (Transmission Lines)
        # Use NetworkX to ensure connectivity or structured graph (e.g., Small World)
        # For simplicity: Connect every node to k nearest neighbors ensuring full connectivity
        temp_points = np.array([(n.lat, n.lon) for n in nodes])
        
        # Build a Minimum Spanning Tree first to ensure connectivity
        G = nx.Graph()
        for n in nodes:
            G.add_node(n.id, pos=(n.lat, n.lon))
            
        # Add all possible edges with distance weights
        all_edges = []
        for i in range(len(nodes)):
            for j in range(i + 1, len(nodes)):
                dist = np.sqrt((nodes[i].lat - nodes[j].lat)**2 + (nodes[i].lon - nodes[j].lon)**2)
                all_edges.append((nodes[i].id, nodes[j].id, dist))
        
        # Sort by distance and add edges to make connected graph
        # Minimal Spanning Tree approach
        all_edges.sort(key=lambda x: x[2])
        
        uf = nx.utils.UnionFind()
        mst_edges = []
        for u, v, w in all_edges:
            if uf[u] != uf[v]:
                uf.union(u, v)
                mst_edges.append((u, v, w))
        
        # Now add some random extra edges for redundancy (mesh-like)
        extra_edges_count = int(len(nodes) * 1.5)
        extra_edges = []
        for u, v, w in all_edges:
            if (u, v, w) not in mst_edges:
                if random.random() < 0.1 and len(extra_edges) < extra_edges_count:
                     extra_edges.append((u, v, w))

        final_edges = mst_edges + extra_edges
        
        edges_obj = []
        edge_id_counter = 0
        for u, v, dist in final_edges:
            # Distance approximation (very rough degrees to km)
            dist_km = dist * 111.0 
            
            edges_obj.append(TransmissionLine(
                id=edge_id_counter,
                source=u,
                target=v,
                capacity_mw=self.config.MAX_CAPACITY_MW,
                length_km=dist_km,
                base_resistance=dist_km * 0.1
            ))
            edge_id_counter += 1
            
        return SimulationState(nodes=nodes, edges=edges_obj)

def generate_wildfire_risk(nodes: List[Node], epicenter: Tuple[float, float], radius_km: float) -> List[Node]:
    """Updates risk_score of nodes based on proximity to a simulated wildfire."""
    updated_nodes = []
    epicenter_lat, epicenter_lon = epicenter
    
    for node in nodes:
        # Distance calc
        dist = np.sqrt((node.lat - epicenter_lat)**2 + (node.lon - epicenter_lon)**2) * 111.0
        if dist < radius_km:
            # Linear risk falloff
            risk = 1.0 - (dist / radius_km)
            node.risk_score = min(1.0, max(node.risk_score, risk))
        updated_nodes.append(node)
    
    return updated_nodes
