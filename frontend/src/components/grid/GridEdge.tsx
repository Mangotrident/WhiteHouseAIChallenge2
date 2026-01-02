import { useState } from 'react';
import { motion } from 'framer-motion';
import type { GridEdge } from '@/types/grid';
import { cn } from '@/lib/utils';

interface GridEdgeProps {
    edge: GridEdge;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}

export function GridEdgeComponent({ edge, x1, y1, x2, y2 }: GridEdgeProps) {
    const [isHovered, setIsHovered] = useState(false);

    const statusColors = {
        active: 'stroke-grid-edge',
        stressed: 'stroke-warning',
        failed: 'stroke-critical',
        rerouted: 'stroke-success',
    };

    const getStrokeDasharray = () => {
        if (edge.status === 'rerouted') return '8,4';
        if (edge.status === 'failed') return '4,4';
        return 'none';
    };

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    return (
        <g
            className="cursor-pointer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Edge line */}
            <motion.line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={cn(
                    'transition-all duration-300',
                    statusColors[edge.status],
                    edge.status === 'failed' && 'failure-cascade',
                    edge.status === 'rerouted' && 'quantum-reroute'
                )}
                strokeWidth={isHovered ? 3 : 2}
                strokeDasharray={getStrokeDasharray()}
                strokeLinecap="round"
                opacity={edge.status === 'failed' ? 0.4 : 0.8}
            />

            {/* Flow animation for active edges */}
            {edge.status === 'active' && (
                <motion.circle
                    r={2}
                    className="fill-primary"
                    animate={{
                        cx: [x1, x2],
                        cy: [y1, y2],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            )}

            {/* Stress indicator */}
            {edge.stress > 80 && edge.status !== 'failed' && (
                <motion.line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className="stroke-warning"
                    strokeWidth={4}
                    strokeLinecap="round"
                    opacity={0.3}
                    animate={{ opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 1, repeat: Infinity }}
                />
            )}

            {/* Tooltip */}
            {isHovered && (
                <g>
                    <rect
                        x={midX + 10}
                        y={midY - 40}
                        width={120}
                        height={70}
                        rx={6}
                        className="fill-card stroke-border"
                    />
                    <text
                        x={midX + 20}
                        y={midY - 25}
                        className="fill-foreground text-[9px] font-semibold"
                    >
                        Transmission Line
                    </text>
                    <text
                        x={midX + 20}
                        y={midY - 10}
                        className="fill-muted-foreground text-[8px]"
                    >
                        Flow: {edge.currentFlow}/{edge.capacity} MW
                    </text>
                    <text
                        x={midX + 20}
                        y={midY + 5}
                        className="fill-muted-foreground text-[8px]"
                    >
                        Stress: {edge.stress}%
                    </text>
                    <text
                        x={midX + 20}
                        y={midY + 20}
                        className={cn(
                            'text-[8px] font-medium',
                            edge.status === 'active' && 'fill-success',
                            edge.status === 'stressed' && 'fill-warning',
                            edge.status === 'failed' && 'fill-critical',
                            edge.status === 'rerouted' && 'fill-primary'
                        )}
                    >
                        Status: {edge.status.toUpperCase()}
                    </text>
                </g>
            )}
        </g>
    );
}
