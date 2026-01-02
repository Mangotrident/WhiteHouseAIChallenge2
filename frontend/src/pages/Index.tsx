import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Zap,
    Activity,
    AlertTriangle,
    Users,
    Building2,
    Ambulance,
    Clock,
    TrendingDown
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { SimulationControls } from '@/components/dashboard/SimulationControls';
import { ComparisonChart } from '@/components/dashboard/ComparisonChart';
import { RiskHeatmapLegend } from '@/components/dashboard/RiskHeatmapLegend';
import { GridMap } from '@/components/grid/GridMap';
import { NodeDetails } from '@/components/grid/NodeDetails';
import { useGridData } from '@/hooks/useGridData';
import type { GridNode } from '@/types/grid';

export default function Index() {
    const {
        nodes,
        edges,
        simulation,
        metrics,
        comparisonData,
        startSimulation,
        stopSimulation,
        resetSimulation,
    } = useGridData();

    const [selectedNode, setSelectedNode] = useState<GridNode | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Update time every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="min-h-screen bg-background">
            <Header riskLevel={metrics.riskLevel} />

            <main className="container mx-auto px-4 py-6">
                {/* Page Title */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <h2 className="text-2xl font-bold">Grid Monitoring Dashboard</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        Real-time monitoring of California's electric grid infrastructure
                    </p>
                </motion.div>

                {/* Top Metrics Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <MetricCard
                        title="Active Nodes"
                        value={`${metrics.activeNodes}/${metrics.totalNodes}`}
                        subtitle="Grid infrastructure"
                        icon={Zap}
                        status={metrics.criticalNodes > 0 ? 'warning' : 'nominal'}
                    />
                    <MetricCard
                        title="System Load"
                        value={`${Math.round((metrics.totalLoad / metrics.maxCapacity) * 100)}%`}
                        subtitle={`${Math.round(metrics.totalLoad).toLocaleString()} MW`}
                        icon={Activity}
                        status={
                            metrics.totalLoad / metrics.maxCapacity > 0.9
                                ? 'critical'
                                : metrics.totalLoad / metrics.maxCapacity > 0.75
                                    ? 'warning'
                                    : 'nominal'
                        }
                    />
                    <MetricCard
                        title="Critical Alerts"
                        value={metrics.criticalNodes}
                        subtitle="Nodes in critical state"
                        icon={AlertTriangle}
                        status={metrics.criticalNodes > 0 ? 'critical' : 'nominal'}
                    />
                    <MetricCard
                        title="Population at Risk"
                        value={metrics.populationAtRisk.toLocaleString()}
                        subtitle="In affected zones"
                        icon={Users}
                        status={metrics.populationAtRisk > 0 ? 'warning' : 'nominal'}
                    />
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Map Column */}
                    <div className="lg:col-span-2 space-y-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="relative"
                        >
                            <div className="absolute top-4 left-4 z-10 flex gap-2">
                                <div className="glass rounded-lg px-3 py-1.5 text-xs font-medium">
                                    California Electric Grid
                                </div>
                                {simulation.isRunning && (
                                    <div className="glass rounded-lg px-3 py-1.5 text-xs font-medium text-primary animate-pulse">
                                        Simulation Active
                                    </div>
                                )}
                            </div>

                            <GridMap
                                nodes={nodes}
                                edges={edges}
                                onNodeClick={setSelectedNode}
                                className="aspect-[4/5] md:aspect-[16/10]"
                            />
                        </motion.div>

                        {/* Human Impact Row */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <MetricCard
                                title="Hospitals"
                                value={metrics.hospitalsAffected}
                                subtitle="Affected facilities"
                                icon={Building2}
                                status={metrics.hospitalsAffected > 0 ? 'critical' : 'nominal'}
                            />
                            <MetricCard
                                title="EMS Stations"
                                value={metrics.emsAffected}
                                subtitle="Without power"
                                icon={Ambulance}
                                status={metrics.emsAffected > 0 ? 'critical' : 'nominal'}
                            />
                            <MetricCard
                                title="Classical Recovery"
                                value={`${metrics.classicalRecoveryTime}m`}
                                subtitle="Estimated time"
                                icon={Clock}
                                status="warning"
                            />
                            <MetricCard
                                title="Quantum Recovery"
                                value={`${metrics.quantumRecoveryTime}m`}
                                subtitle={`${Math.round((1 - metrics.quantumRecoveryTime / metrics.classicalRecoveryTime) * 100)}% faster`}
                                icon={TrendingDown}
                                status="nominal"
                            />
                        </div>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-4">
                        {/* Node Details or Simulation Controls */}
                        {selectedNode ? (
                            <NodeDetails node={selectedNode} onClose={() => setSelectedNode(null)} />
                        ) : (
                            <SimulationControls
                                simulation={simulation}
                                onStart={startSimulation}
                                onStop={stopSimulation}
                                onReset={resetSimulation}
                            />
                        )}

                        {/* Comparison Chart */}
                        <ComparisonChart data={comparisonData} />

                        {/* Risk Legend */}
                        <RiskHeatmapLegend />
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-border mt-8 py-4">
                <div className="container mx-auto px-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span>FIREWALL-GRID+ v1.0.0</span>
                    <span>Last sync: {currentTime.toLocaleTimeString()}</span>
                </div>
            </footer>
        </div>
    );
}
