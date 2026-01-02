import { useState, useCallback, useEffect } from 'react';
import type { GridNode, GridEdge, SimulationState, DashboardMetrics, MetricData } from '@/types/grid';

// Mock data for California grid
const mockNodes: GridNode[] = [
    { id: 'n1', name: 'SF Substation', type: 'substation', position: { x: 120, y: 180 }, status: 'nominal', load: 75, capacity: 500, riskScore: 25 },
    { id: 'n2', name: 'Oakland Gen', type: 'generator', position: { x: 160, y: 200 }, status: 'nominal', load: 82, capacity: 800, riskScore: 30 },
    { id: 'n3', name: 'SF General Hospital', type: 'hospital', position: { x: 130, y: 195 }, status: 'nominal', load: 45, capacity: 50, riskScore: 15, criticalFacility: true, population: 850 },
    { id: 'n4', name: 'San Jose Hub', type: 'substation', position: { x: 150, y: 280 }, status: 'warning', load: 88, capacity: 600, riskScore: 65 },
    { id: 'n5', name: 'LA Central', type: 'substation', position: { x: 200, y: 480 }, status: 'nominal', load: 70, capacity: 1200, riskScore: 35 },
    { id: 'n6', name: 'LA Gen Plant', type: 'generator', position: { x: 230, y: 460 }, status: 'nominal', load: 78, capacity: 2000, riskScore: 28 },
    { id: 'n7', name: 'Cedars-Sinai', type: 'hospital', position: { x: 195, y: 470 }, status: 'nominal', load: 55, capacity: 80, riskScore: 20, criticalFacility: true, population: 1200 },
    { id: 'n8', name: 'LAFD Central', type: 'ems', position: { x: 210, y: 490 }, status: 'nominal', load: 40, capacity: 30, riskScore: 18, criticalFacility: true },
    { id: 'n9', name: 'Fresno Sub', type: 'substation', position: { x: 220, y: 340 }, status: 'nominal', load: 65, capacity: 400, riskScore: 40 },
    { id: 'n10', name: 'Sacramento Hub', type: 'substation', position: { x: 180, y: 150 }, status: 'nominal', load: 72, capacity: 550, riskScore: 32 },
    { id: 'n11', name: 'UC Davis Medical', type: 'hospital', position: { x: 175, y: 140 }, status: 'nominal', load: 48, capacity: 60, riskScore: 22, criticalFacility: true, population: 600 },
    { id: 'n12', name: 'San Diego Grid', type: 'substation', position: { x: 240, y: 550 }, status: 'warning', load: 85, capacity: 700, riskScore: 58 },
    { id: 'n13', name: 'Bakersfield Res', type: 'residential', position: { x: 250, y: 400 }, status: 'nominal', load: 60, capacity: 300, riskScore: 35, population: 380000 },
    { id: 'n14', name: 'Silicon Valley Ind', type: 'industrial', position: { x: 145, y: 260 }, status: 'nominal', load: 90, capacity: 450, riskScore: 45 },
    { id: 'n15', name: 'Diablo Canyon', type: 'generator', position: { x: 100, y: 320 }, status: 'nominal', load: 95, capacity: 2250, riskScore: 12 },
];

const mockEdges: GridEdge[] = [
    { id: 'e1', source: 'n1', target: 'n2', status: 'active', capacity: 400, currentFlow: 280, stress: 70 },
    { id: 'e2', source: 'n1', target: 'n3', status: 'active', capacity: 100, currentFlow: 45, stress: 45 },
    { id: 'e3', source: 'n2', target: 'n4', status: 'stressed', capacity: 500, currentFlow: 420, stress: 84 },
    { id: 'e4', source: 'n4', target: 'n14', status: 'active', capacity: 350, currentFlow: 280, stress: 80 },
    { id: 'e5', source: 'n4', target: 'n9', status: 'active', capacity: 400, currentFlow: 240, stress: 60 },
    { id: 'e6', source: 'n9', target: 'n5', status: 'active', capacity: 600, currentFlow: 380, stress: 63 },
    { id: 'e7', source: 'n5', target: 'n6', status: 'active', capacity: 1500, currentFlow: 1100, stress: 73 },
    { id: 'e8', source: 'n5', target: 'n7', status: 'active', capacity: 120, currentFlow: 55, stress: 46 },
    { id: 'e9', source: 'n5', target: 'n8', status: 'active', capacity: 80, currentFlow: 30, stress: 38 },
    { id: 'e10', source: 'n10', target: 'n1', status: 'active', capacity: 450, currentFlow: 320, stress: 71 },
    { id: 'e11', source: 'n10', target: 'n11', status: 'active', capacity: 90, currentFlow: 48, stress: 53 },
    { id: 'e12', source: 'n5', target: 'n12', status: 'stressed', capacity: 550, currentFlow: 480, stress: 87 },
    { id: 'e13', source: 'n9', target: 'n13', status: 'active', capacity: 280, currentFlow: 180, stress: 64 },
    { id: 'e14', source: 'n15', target: 'n4', status: 'active', capacity: 800, currentFlow: 600, stress: 75 },
    { id: 'e15', source: 'n15', target: 'n9', status: 'active', capacity: 700, currentFlow: 450, stress: 64 },
];

const generateTimeSeriesData = (count: number): MetricData[] => {
    const now = Date.now();
    return Array.from({ length: count }, (_, i) => ({
        timestamp: now - (count - i) * 60000,
        classical: 45 + Math.random() * 30,
        quantum: 25 + Math.random() * 20,
    }));
};

export function useGridData() {
    const [nodes, setNodes] = useState<GridNode[]>(mockNodes);
    const [edges, setEdges] = useState<GridEdge[]>(mockEdges);
    const [simulation, setSimulation] = useState<SimulationState>({
        isRunning: false,
        currentStep: 0,
        totalSteps: 100,
        mode: 'classical',
        cascadeNodes: [],
        reroutedEdges: [],
    });

    const [comparisonData, setComparisonData] = useState<MetricData[]>(generateTimeSeriesData(30));

    const metrics: DashboardMetrics = {
        totalNodes: nodes.length,
        activeNodes: nodes.filter(n => n.status !== 'offline').length,
        criticalNodes: nodes.filter(n => n.status === 'critical').length,
        totalLoad: nodes.reduce((sum, n) => sum + (n.load * n.capacity / 100), 0),
        maxCapacity: nodes.reduce((sum, n) => sum + n.capacity, 0),
        riskLevel: nodes.some(n => n.riskScore > 80) ? 'critical' :
            nodes.some(n => n.riskScore > 60) ? 'high' :
                nodes.some(n => n.riskScore > 40) ? 'medium' : 'low',
        hospitalsAffected: nodes.filter(n => n.type === 'hospital' && n.status !== 'nominal').length,
        emsAffected: nodes.filter(n => n.type === 'ems' && n.status !== 'nominal').length,
        populationAtRisk: nodes.filter(n => n.status !== 'nominal').reduce((sum, n) => sum + (n.population || 0), 0),
        classicalRecoveryTime: 47,
        quantumRecoveryTime: 12,
    };

    const startSimulation = useCallback((mode: 'classical' | 'quantum') => {
        setSimulation(prev => ({
            ...prev,
            isRunning: true,
            currentStep: 0,
            mode,
            cascadeNodes: [],
            reroutedEdges: [],
        }));
    }, []);

    const stopSimulation = useCallback(() => {
        setSimulation(prev => ({ ...prev, isRunning: false }));
    }, []);

    const resetSimulation = useCallback(() => {
        setNodes(mockNodes);
        setEdges(mockEdges);
        setSimulation({
            isRunning: false,
            currentStep: 0,
            totalSteps: 100,
            mode: 'classical',
            cascadeNodes: [],
            reroutedEdges: [],
        });
    }, []);

    const triggerCascade = useCallback((nodeId: string) => {
        setSimulation(prev => ({
            ...prev,
            cascadeNodes: [...prev.cascadeNodes, nodeId],
        }));
        setNodes(prev => prev.map(n =>
            n.id === nodeId ? { ...n, status: 'critical' as const } : n
        ));
    }, []);

    // Simulation loop
    useEffect(() => {
        if (!simulation.isRunning) return;

        const interval = setInterval(() => {
            setSimulation(prev => {
                if (prev.currentStep >= prev.totalSteps) {
                    return { ...prev, isRunning: false };
                }

                // Simulate cascade or recovery based on mode
                const step = prev.currentStep + 1;

                if (step % 10 === 0 && step < 50) {
                    // Trigger random cascade
                    const vulnerableNodes = nodes.filter(n => n.riskScore > 50 && n.status === 'nominal');
                    if (vulnerableNodes.length > 0) {
                        const target = vulnerableNodes[Math.floor(Math.random() * vulnerableNodes.length)];
                        triggerCascade(target.id);
                    }
                }

                if (step > 50 && prev.mode === 'quantum') {
                    // Quantum rerouting kicks in faster
                    const failedEdges = edges.filter(e => e.status === 'failed');
                    if (failedEdges.length > 0) {
                        setEdges(prevEdges => prevEdges.map(e =>
                            e.status === 'failed' ? { ...e, status: 'rerouted' as const } : e
                        ));
                    }
                }

                return { ...prev, currentStep: step };
            });

            // Update comparison data
            setComparisonData(prev => [
                ...prev.slice(1),
                {
                    timestamp: Date.now(),
                    classical: 45 + Math.random() * 30,
                    quantum: 25 + Math.random() * 20,
                },
            ]);
        }, 100);

        return () => clearInterval(interval);
    }, [simulation.isRunning, nodes, edges, triggerCascade]);

    return {
        nodes,
        edges,
        simulation,
        metrics,
        comparisonData,
        startSimulation,
        stopSimulation,
        resetSimulation,
        triggerCascade,
    };
}
