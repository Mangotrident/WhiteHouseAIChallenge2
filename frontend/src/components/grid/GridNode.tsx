import { useState } from 'react';
import { motion } from 'framer-motion';
import type { GridNode } from '@/types/grid';
import { cn } from '@/lib/utils';

interface GridNodeProps {
    node: GridNode;
    onClick?: () => void;
}

const nodeIcons: Record<GridNode['type'], string> = {
    substation: '⚡',
    generator: '🔋',
    hospital: '🏥',
    ems: '🚑',
    residential: '🏠',
    industrial: '🏭',
};

export function GridNodeComponent({ node, onClick }: GridNodeProps) {
    const [isHovered, setIsHovered] = useState(false);

    const statusColors = {
        nominal: 'fill-success stroke-success',
        warning: 'fill-warning stroke-warning',
        critical: 'fill-critical stroke-critical',
        offline: 'fill-muted stroke-muted',
    };

    const nodeSize = node.criticalFacility ? 14 : node.type === 'generator' ? 12 : 10;

    return (
        <g
            className="cursor-pointer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={onClick}
        >
            {/* Pulse ring for critical facilities */}
            {node.criticalFacility && (
                <motion.circle
                    cx={node.position.x}
                    cy={node.position.y}
                    r={nodeSize + 8}
                    className="fill-none stroke-primary/30"
                    strokeWidth={2}
                    animate={{ r: [nodeSize + 8, nodeSize + 16, nodeSize + 8], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            )}

            {/* Main node circle */}
            <motion.circle
                cx={node.position.x}
                cy={node.position.y}
                r={isHovered ? nodeSize + 2 : nodeSize}
                className={cn(
                    'transition-all duration-200',
                    statusColors[node.status],
                    node.status === 'critical' && 'node-pulse'
                )}
                fillOpacity={0.8}
                strokeWidth={2}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.95 }}
            />

            {/* Node icon */}
            <text
                x={node.position.x}
                y={node.position.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[8px] pointer-events-none"
            >
                {nodeIcons[node.type]}
            </text>

            {/* Tooltip */}
            {isHovered && (
                <g>
                    <rect
                        x={node.position.x + 15}
                        y={node.position.y - 50}
                        width={140}
                        height={90}
                        rx={6}
                        className="fill-card stroke-border"
                    />
                    <text
                        x={node.position.x + 25}
                        y={node.position.y - 35}
                        className="fill-foreground text-[9px] font-semibold"
                    >
                        {node.name}
                    </text>
                    <text
                        x={node.position.x + 25}
                        y={node.position.y - 20}
                        className="fill-muted-foreground text-[8px]"
                    >
                        Load: {node.load}% | Cap: {node.capacity}MW
                    </text>
                    <text
                        x={node.position.x + 25}
                        y={node.position.y - 5}
                        className="fill-muted-foreground text-[8px]"
                    >
                        Risk Score: {node.riskScore}
                    </text>
                    <text
                        x={node.position.x + 25}
                        y={node.position.y + 10}
                        className={cn(
                            'text-[8px] font-medium',
                            node.status === 'nominal' && 'fill-success',
                            node.status === 'warning' && 'fill-warning',
                            node.status === 'critical' && 'fill-critical'
                        )}
                    >
                        Status: {node.status.toUpperCase()}
                    </text>
                    {node.population && (
                        <text
                            x={node.position.x + 25}
                            y={node.position.y + 25}
                            className="fill-muted-foreground text-[8px]"
                        >
                            Population: {node.population.toLocaleString()}
                        </text>
                    )}
                </g>
            )}
        </g>
    );
}
