import copy
from typing import List, Dict
from src.data.schema import SimulationState
from src.data.generators import GridGenerator, generate_wildfire_risk
from src.graph.manager import GraphManager
from src.ai.risk_model import RiskPredictor
from src.optimization.classical import ClassicalRouter
from src.optimization.quantum import QAOARouter
from src.visualization.plotter import GraphPlotter
from src.config import CONFIG

class SimulationEngine:
    def __init__(self):
        self.generator = GridGenerator()
        self.risk_model = RiskPredictor()
    
    def run_wildfire_scenario(self, iterations: int = 1) -> Dict:
        """
        Runs a full scenario:
        1. Generate Grid
        2. Introduce Wildfire
        3. Predict Risks
        4. Simulate Failures
        5. Attempt Recovery/Routing (Classical vs Quantum)
        """
        results = {
            "initial_hospitals_online": 0,
            "post_failure_hospitals_online": 0,
            "classical_rerouted_success": 0,
            "quantum_rerouted_success": 0
        }
        
        print(f"Starting {iterations} iterations of Wildfire Scenario...")
        
        for _ in range(iterations):
            # 1. Generate Fresh Grid
            state = self.generator.generate_synthetic_grid()
            gm = GraphManager(state)
            
            # Count Initial Critical
            initial_status = gm.get_critical_facility_status()
            results["initial_hospitals_online"] += sum(initial_status.values())
            
            # 2. Introduce Wildfire (High Risk in random area)
            epicenter = self.generator.generate_random_coordinates()
            state.nodes = generate_wildfire_risk(state.nodes, epicenter, radius_km=15.0)
            
            # 3. AI Risk Prediction
            risk_map = self.risk_model.predict_risk(state)
            
            # Rebuild graph to update risk attributes for plotting
            gm.build_graph() 
            if _ == 0:
                print("Generating initial risk heatmap...")
                GraphPlotter.plot_grid(gm, filename=f"risk_heatmap_iter_{_}.png")
            
            # 4. Simulate Cascading Failure based on Risk
            # Nodes with Risk > 0.85 fail
            failed_nodes = [nid for nid, r in risk_map.items() if r > 0.85]
            
            # Apply failure
            gm.simulate_failure(failed_nodes)
            
            # Check Status Post-Failure
            post_status = gm.get_critical_facility_status()
            results["post_failure_hospitals_online"] += sum(post_status.values())
            
            # 5. Routing Recovery Test
            # Pick a critical hospital that is offline or at risk and try to route to it from a Plant
            # For this simplified metric: We check if a path EXISTS using the optimizers
            # A "Success" is finding a valid path when one might generally exist but be hard to find 
            # (though BFS finds it if it exists, here we test the router classes)
            
            plants = [n for n in state.nodes if n.type == "power_plant" and n.active]
            hospitals = [n for n in state.nodes if n.type == "hospital" and n.active]
            
            if plants and hospitals:
                source = plants[0].id
                target = hospitals[0].id
                
                c_router = ClassicalRouter(gm)
                q_router = QAOARouter(gm)
                
                c_path = c_router.find_optimal_path(source, target)
                q_path = q_router.find_optimal_path(source, target)
                
                if c_path: results["classical_rerouted_success"] += 1
                if q_path: results["quantum_rerouted_success"] += 1
        
        # Average results
        for k in results:
            results[k] /= iterations
            
        return results
