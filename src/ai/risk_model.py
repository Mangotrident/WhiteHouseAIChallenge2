import random
from typing import List, Dict
from src.data.schema import Node, SimulationState
from src.config import CONFIG

class RiskPredictor:
    def __init__(self):
        self.config = CONFIG
    
    def predict_risk(self, state: SimulationState) -> Dict[int, float]:
        """
        Simulates an AI model predicting failure risk for each node.
        Returns: Map of Node ID -> Risk Score (0.0 to 1.0)
        """
        risk_map = {}
        
        for node in state.nodes:
            # 1. Environmental Factor (already in node.risk_score from generator)
            env_risk = node.risk_score 
            
            # 2. Load Stress Factor (Simulated)
            # If load is near capacity (simulated here by base_load vs arbitrary max)
            # In a real flow, this would come from the GridGraph flow analysis
            load_utilization = min(1.0, node.base_load_mw / (self.config.MAX_CAPACITY_MW * 0.5)) # Heuristic
            
            stress_risk = 0.0
            if load_utilization > self.config.CRITICAL_LOAD_THRESHOLD:
                stress_risk = (load_utilization - self.config.CRITICAL_LOAD_THRESHOLD) * 2.0
            
            # 3. Component Health / Historical (Randomized for demo variance)
            # "Age" or "Maintenance needed"
            health_risk = random.uniform(0.0, 0.2)
            
            # weighted sum
            total_risk = (
                (env_risk * self.config.WEIGHT_FIRE_RISK) +
                (stress_risk * self.config.WEIGHT_LOAD_STRESS) +
                (health_risk * 0.2)
            )
            
            # Normalize
            total_risk = min(1.0, max(0.0, total_risk))
            risk_map[node.id] = total_risk
            
            # Update node's internal state
            node.risk_score = total_risk
            
        return risk_map

    def predict_cascading_failure(self, state: SimulationState, graph_manager) -> List[int]:
        """
        Predicts which nodes are likely to fail NEXT given current state.
        Uses a high threshold for "Predicted Failure".
        """
        predicted_failures = []
        for node in state.nodes:
            if node.active and node.risk_score > 0.85: # Threshold
                predicted_failures.append(node.id)
        return predicted_failures
