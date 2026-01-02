import { motion } from 'framer-motion';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';
import type { MetricData } from '@/types/grid';

interface ComparisonChartProps {
    data: MetricData[];
    title?: string;
}

export function ComparisonChart({ data, title = 'Recovery Time Comparison' }: ComparisonChartProps) {
    const formattedData = data.map((d) => ({
        ...d,
        time: new Date(d.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        }),
    }));

    return (
        <Card variant="glow" className="w-full">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="h-[200px] w-full"
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formattedData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--border))"
                                opacity={0.3}
                            />
                            <XAxis
                                dataKey="time"
                                stroke="hsl(var(--muted-foreground))"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="hsl(var(--muted-foreground))"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}m`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                }}
                                labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
                            />
                            <Legend
                                wrapperStyle={{ fontSize: '11px' }}
                                iconType="circle"
                                iconSize={8}
                            />
                            <Line
                                type="monotone"
                                dataKey="classical"
                                stroke="hsl(var(--warning))"
                                strokeWidth={2}
                                dot={false}
                                name="Classical"
                            />
                            <Line
                                type="monotone"
                                dataKey="quantum"
                                stroke="hsl(var(--primary))"
                                strokeWidth={2}
                                dot={false}
                                name="Quantum-Inspired"
                                strokeDasharray="0"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </motion.div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-warning/10 p-3 text-center">
                        <p className="text-xs text-muted-foreground">Classical Avg</p>
                        <p className="text-lg font-bold font-mono text-warning">47m</p>
                    </div>
                    <div className="rounded-lg bg-primary/10 p-3 text-center">
                        <p className="text-xs text-muted-foreground">Quantum Avg</p>
                        <p className="text-lg font-bold font-mono text-primary">12m</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
