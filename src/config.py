from dataclasses import dataclass

@dataclass
class SimulationConfig:
    # Grid Generation
    NUM_SUBSTATIONS: int = 20
    NUM_HOSPITALS: int = 3
    NUM_POWER_PLANTS: int = 2
    CONNECTION_PROBABILITY: float = 0.3
    
    # Risk Weights
    WEIGHT_FIRE_RISK: float = 0.6
    WEIGHT_LOAD_STRESS: float = 0.4
    
    # Simulation
    MAX_CAPACITY_MW: float = 100.0  # Max capacity of a line
    CRITICAL_LOAD_THRESHOLD: float = 0.8 # 80% load triggers stress
    
    # Visualization
    MAP_CENTER_LAT: float = 37.7749  # San Francisco
    MAP_CENTER_LON: float = -122.4194
    AREA_SIZE_KM: float = 50.0

CONFIG = SimulationConfig()
