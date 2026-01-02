import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Zap, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { SimulationState } from '@/types/grid';
import { cn } from '@/lib/utils';

interface SimulationControlsProps {
    simulation: SimulationState;
    onStart: (mode: 'classical' | 'quantum') => void;
    onStop: () => void;
    onReset: () => void;
}

export function SimulationControls({
    simulation,
    onStart,
    onStop,
    onReset,
}: SimulationControlsProps) {
    const progress = (simulation.currentStep / simulation.totalSteps) * 100;

    return (
        <Card variant="glow" className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                    <Zap className="h-4 w-4 text-primary" />
                    Cascade Simulation
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Mode Selection */}
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant={simulation.mode === 'classical' && simulation.isRunning ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => onStart('classical')}
                        disabled={simulation.isRunning}
                        className="gap-2"
                    >
                        <Cpu className="h-4 w-4" />
                        Classical
                    </Button>
                    <Button
                        variant={simulation.mode === 'quantum' && simulation.isRunning ? 'glow' : 'outline'}
                        size="sm"
                        onClick={() => onStart('quantum')}
                        disabled={simulation.isRunning}
                        className={cn(
                            'gap-2',
                            simulation.mode === 'quantum' && simulation.isRunning && 'bg-grid-quantum'
                        )}
                    >
                        <motion.span
                            animate={simulation.isRunning && simulation.mode === 'quantum' ? { rotate: 360 } : {}}
                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                            ⚛
                        </motion.span>
                        Quantum
                    </Button>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-mono text-primary">
                            {simulation.currentStep}/{simulation.totalSteps}
                        </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {/* Cascade Info */}
                {simulation.cascadeNodes.length > 0 && (
                    <div className="rounded-lg bg-critical/10 p-3">
                        <p className="text-xs font-medium text-critical">
                            Cascading Failures: {simulation.cascadeNodes.length} nodes
                        </p>
                    </div>
                )}

                {/* Control Buttons */}
                <div className="flex gap-2">
                    {simulation.isRunning ? (
                        <Button variant="warning" size="sm" className="flex-1" onClick={onStop}>
                            <Pause className="h-4 w-4 mr-2" />
                            Pause
                        </Button>
                    ) : (
                        <Button
                            variant="success"
                            size="sm"
                            className="flex-1"
                            onClick={() => onStart(simulation.mode)}
                            disabled={simulation.currentStep >= simulation.totalSteps}
                        >
                            <Play className="h-4 w-4 mr-2" />
                            {simulation.currentStep > 0 ? 'Resume' : 'Start'}
                        </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={onReset}>
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                </div>

                {/* Mode Description */}
                <p className="text-xs text-muted-foreground">
                    {simulation.mode === 'classical'
                        ? 'Traditional load balancing with sequential rerouting'
                        : 'Quantum-inspired optimization for parallel path discovery'}
                </p>
            </CardContent>
        </Card>
    );
}
