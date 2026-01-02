import matplotlib.pyplot as plt
import networkx as nx
from src.data.schema import NodeType

class GraphPlotter:
    @staticmethod
    def plot_grid(graph_manager, filename="grid_risk_heatmap.png"):
        """
        Plots the current state of the grid.
        Nodes are colored by Risk Score (Green -> Red).
        """
        G = graph_manager.graph
        pos = {n: (G.nodes[n]['lon'], G.nodes[n]['lat']) for n in G.nodes}
        
        # Color Map based on Risk
        node_colors = []
        for n in G.nodes:
            risk = G.nodes[n].get('risk_score', 0.0)
            # Create a color from Green (0 risk) to Red (1.0 risk)
            # Simple RGB interpolation
            r = risk
            g = 1.0 - risk
            b = 0.0
            node_colors.append((r, g, b))
        
        plt.figure(figsize=(10, 8))
        
        # Draw Edges first
        nx.draw_networkx_edges(G, pos, edge_color='gray', alpha=0.5)
        
        # Draw Nodes
        # Separate by type for shapes/sizes if desired, but for now uniform size
        nx.draw_networkx_nodes(G, pos, node_color=node_colors, node_size=300)
        
        # Labels for critical facilities
        labels = {}
        for n in G.nodes:
            if G.nodes[n].get('is_critical'):
                labels[n] = "H" if G.nodes[n].get('type') == NodeType.HOSPITAL else "!"
        
        nx.draw_networkx_labels(G, pos, labels=labels, font_color='white', font_weight='bold')
        
        plt.title("Grid Risk Heatmap (Red=High Risk)")
        plt.xlabel("Longitude")
        plt.ylabel("Latitude")
        
        try:
            plt.savefig(filename)
            print(f"Saved visualization to {filename}")
        except Exception as e:
            print(f"Failed to save visualization: {e}")
        finally:
            plt.close()
