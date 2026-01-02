from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field

class NodeType(str, Enum):
    SUBSTATION = "substation"
    POWER_PLANT = "power_plant"
    HOSPITAL = "hospital"
    EMS = "ems"
    CONSUMER = "consumer"

class Node(BaseModel):
    id: int
    type: NodeType
    lat: float
    lon: float
    name: str
    base_load_mw: float = 0.0
    is_critical: bool = False
    
    # Dynamic attributes (could be in a separate state object, but simple for MVP)
    current_load_mw: float = 0.0
    risk_score: float = 0.0  # 0.0 to 1.0
    active: bool = True

class TransmissionLine(BaseModel):
    id: int
    source: int
    target: int
    capacity_mw: float
    length_km: float
    
    # Dynamic attributes
    current_flow_mw: float = 0.0
    failure_probability: float = 0.0
    active: bool = True
    base_resistance: float = 1.0 # arbitrary units for calculation

class SimulationState(BaseModel):
    nodes: List[Node]
    edges: List[TransmissionLine]
    timestamp: Optional[str] = None
