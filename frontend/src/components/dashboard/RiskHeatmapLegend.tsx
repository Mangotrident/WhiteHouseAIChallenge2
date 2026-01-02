import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame } from 'lucide-react';

export function RiskHeatmapLegend() {
    const levels = [
        { label: 'Low', value: '0-25', color: 'bg-success' },
        { label: 'Medium', value: '26-50', color: 'bg-chart-1' },
        { label: 'High', value: '51-75', color: 'bg-warning' },
        { label: 'Critical', value: '76-100', color: 'bg-critical' },
    ];

    return (
        <Card variant="glass" className="w-full">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                    <Flame className="h-4 w-4 text-warning" />
                    AI Risk Score
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {levels.map((level, i) => (
                    <motion.div
                        key={level.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-3"
                    >
                        <div className={`h-3 w-8 rounded ${level.color}`} />
                        <span className="text-xs text-muted-foreground">{level.label}</span>
                        <span className="ml-auto text-xs font-mono text-foreground">{level.value}</span>
                    </motion.div>
                ))}

                <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                        Risk scores calculated using ML models based on weather, demand, and infrastructure age.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
