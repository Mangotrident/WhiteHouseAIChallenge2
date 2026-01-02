export type NodeStatus = 'nominal' | 'warning' | 'critical' | 'offline';
export type EdgeStatus = 'active' | 'stressed' | 'failed' | 'rerouted';

export interface GridNode {
    id: string;
    name: string;
    type: 'substation' | 'generator' | 'hospital' | 'ems' | 'residential' | 'industrial';
    position: { x: number; y: number };
    status: NodeStatus;
    load: number; // percentage 0-100
    capacity: number; // MW
    riskScore: number; // 0-100
    population?: number;
    criticalFacility?: boolean;
}

export interface GridEdge {
    id: string;
    source: string;
    target: string;
    status: EdgeStatus;
    capacity: number; // MW
    currentFlow: number; // MW
    stress: number; // percentage 0-100
}

export interface SimulationState {
    isRunning: boolean;
    currentStep: number;
    totalSteps: number;
    mode: 'classical' | 'quantum';
    cascadeNodes: string[];
    reroutedEdges: string[];
}

export interface MetricData {
    timestamp: number;
    classical: number;
    quantum: number;
}

export interface DashboardMetrics {
    totalNodes: number;
    activeNodes: number;
    criticalNodes: number;
    totalLoad: number;
    maxCapacity: number;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    hospitalsAffected: number;
    emsAffected: number;
    populationAtRisk: number;
    classicalRecoveryTime: number;
    quantumRecoveryTime: number;
}
