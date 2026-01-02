import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Users, AlertTriangle, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Progress } from '@/components/ui/progress';
import type { GridNode } from '@/types/grid';

interface NodeDetailsProps {
    node: GridNode | null;
    onClose: () => void;
}

const nodeTypeLabels: Record<GridNode['type'], string> = {
    substation: 'Substation',
    generator: 'Power Generator',
    hospital: 'Hospital',
    ems: 'Emergency Services',
    residential: 'Residential Area',
    industrial: 'Industrial Zone',
};

export function NodeDetails({ node, onClose }: NodeDetailsProps) {
    return (
        <AnimatePresence>
            {node && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                >
                    <Card variant="glow" className="w-full">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-base">{node.name}</CardTitle>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {nodeTypeLabels[node.type]}
                                    </p>
                                </div>
                                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Status */}
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Status</span>
                                <StatusBadge status={node.status} pulse={node.status === 'critical'} />
                            </div>

                            {/* Load */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <Zap className="h-4 w-4" />
                                        Load
                                    </span>
                                    <span className="font-mono">
                                        {Math.round(node.load * node.capacity / 100)} / {node.capacity} MW
                                    </span>
                                </div>
                                <Progress
                                    value={node.load}
                                    className={`h-2 ${node.load > 90
                                            ? '[&>div]:bg-critical'
                                            : node.load > 75
                                                ? '[&>div]:bg-warning'
                                                : '[&>div]:bg-success'
                                        }`}
                                />
                            </div>

                            {/* Risk Score */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <AlertTriangle className="h-4 w-4" />
                                        AI Risk Score
                                    </span>
                                    <span
                                        className={`font-mono font-bold ${node.riskScore > 75
                                                ? 'text-critical'
                                                : node.riskScore > 50
                                                    ? 'text-warning'
                                                    : 'text-success'
                                            }`}
                                    >
                                        {node.riskScore}/100
                                    </span>
                                </div>
                                <Progress
                                    value={node.riskScore}
                                    className={`h-2 ${node.riskScore > 75
                                            ? '[&>div]:bg-critical'
                                            : node.riskScore > 50
                                                ? '[&>div]:bg-warning'
                                                : '[&>div]:bg-success'
                                        }`}
                                />
                            </div>

                            {/* Population */}
                            {node.population && (
                                <div className="flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-muted-foreground">
                                        <Users className="h-4 w-4" />
                                        Population Served
                                    </span>
                                    <span className="font-mono">{node.population.toLocaleString()}</span>
                                </div>
                            )}

                            {/* Critical Facility Badge */}
                            {node.criticalFacility && (
                                <div className="rounded-lg bg-primary/10 p-3 flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-primary" />
                                    <span className="text-xs font-medium text-primary">
                                        Critical Infrastructure - Priority Power Restoration
                                    </span>
                                </div>
                            )}

                            {/* Risk Factors */}
                            <div className="pt-2 border-t border-border">
                                <p className="text-xs font-medium mb-2">Risk Factors:</p>
                                <ul className="text-xs text-muted-foreground space-y-1">
                                    {node.load > 85 && <li>• High load utilization</li>}
                                    {node.riskScore > 50 && <li>• Elevated failure probability</li>}
                                    {node.criticalFacility && <li>• Serves critical facilities</li>}
                                    {node.status === 'warning' && <li>• Currently in warning state</li>}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
