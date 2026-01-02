import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { GridNode, GridEdge } from '@/types/grid';
import { GridNodeComponent } from './GridNode';
import { GridEdgeComponent } from './GridEdge';
import { cn } from '@/lib/utils';

interface GridMapProps {
    nodes: GridNode[];
    edges: GridEdge[];
    onNodeClick?: (node: GridNode) => void;
    className?: string;
}

export function GridMap({ nodes, edges, onNodeClick, className }: GridMapProps) {
    const nodesById = useMemo(() => {
        return nodes.reduce((acc, node) => {
            acc[node.id] = node;
            return acc;
        }, {} as Record<string, GridNode>);
    }, [nodes]);

    const getEdgePath = useCallback(
        (edge: GridEdge) => {
            const source = nodesById[edge.source];
            const target = nodesById[edge.target];
            if (!source || !target) return null;
            return {
                x1: source.position.x,
                y1: source.position.y,
                x2: target.position.x,
                y2: target.position.y,
            };
        },
        [nodesById]
    );

    return (
        <div
            className={cn(
                'relative w-full h-full min-h-[500px] rounded-xl overflow-hidden',
                'bg-background/50 border border-border',
                'grid-pattern',
                className
            )}
        >
            {/* Scanline overlay */}
            <div className="absolute inset-0 scanline pointer-events-none" />

            {/* California outline background */}
            <svg
                viewBox="0 0 400 650"
                className="absolute inset-0 w-full h-full"
                style={{ opacity: 0.1 }}
            >
                <path
                    d="M100,50 L120,60 L130,80 L140,100 L135,120 L130,150 L125,180 L120,200 L115,230 L110,260 L115,290 L120,320 L130,350 L145,380 L160,410 L180,440 L200,470 L220,500 L240,530 L250,560 L245,590 L230,600 L200,590 L170,580 L140,570 L110,550 L90,520 L80,480 L75,440 L70,400 L65,360 L70,320 L80,280 L90,240 L95,200 L98,160 L100,120 L102,80 Z"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="2"
                />
            </svg>

            {/* Grid visualization */}
            <svg viewBox="0 0 400 650" className="absolute inset-0 w-full h-full">
                {/* Render edges first (below nodes) */}
                <g className="edges">
                    {edges.map((edge) => {
                        const path = getEdgePath(edge);
                        if (!path) return null;
                        return (
                            <GridEdgeComponent
                                key={edge.id}
                                edge={edge}
                                x1={path.x1}
                                y1={path.y1}
                                x2={path.x2}
                                y2={path.y2}
                            />
                        );
                    })}
                </g>

                {/* Render nodes */}
                <g className="nodes">
                    {nodes.map((node) => (
                        <GridNodeComponent
                            key={node.id}
                            node={node}
                            onClick={() => onNodeClick?.(node)}
                        />
                    ))}
                </g>
            </svg>

            {/* Glow effects layer */}
            <div className="absolute inset-0 pointer-events-none">
                {nodes
                    .filter((n) => n.status === 'critical')
                    .map((node) => (
                        <motion.div
                            key={`glow-${node.id}`}
                            className="absolute w-16 h-16 rounded-full bg-critical/20 blur-xl"
                            style={{
                                left: `${(node.position.x / 400) * 100}%`,
                                top: `${(node.position.y / 650) * 100}%`,
                                transform: 'translate(-50%, -50%)',
                            }}
                            animate={{ opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                    ))}
            </div>
        </div>
    );
}
