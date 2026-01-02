import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: LucideIcon;
    trend?: 'up' | 'down' | 'stable';
    trendValue?: string;
    status?: 'nominal' | 'warning' | 'critical';
    className?: string;
}

export function MetricCard({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    trendValue,
    status = 'nominal',
    className,
}: MetricCardProps) {
    const statusColors = {
        nominal: 'text-success',
        warning: 'text-warning',
        critical: 'text-critical',
    };

    const statusGlows = {
        nominal: 'box-glow-success',
        warning: 'box-glow-warning',
        critical: 'box-glow-critical',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={cn(
                'metric-card relative overflow-hidden',
                statusGlows[status],
                className
            )}
        >
            <div className="relative z-10">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {title}
                        </p>
                        <p className={cn('mt-2 text-3xl font-bold font-mono', statusColors[status])}>
                            {value}
                        </p>
                        {subtitle && (
                            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
                        )}
                    </div>
                    <div className={cn('rounded-lg bg-secondary/50 p-2', statusColors[status])}>
                        <Icon className="h-5 w-5" />
                    </div>
                </div>

                {trend && trendValue && (
                    <div className="mt-4 flex items-center gap-1">
                        <span
                            className={cn(
                                'text-xs font-medium',
                                trend === 'up' ? 'text-success' : trend === 'down' ? 'text-critical' : 'text-muted-foreground'
                            )}
                        >
                            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
                        </span>
                    </div>
                )}
            </div>

            {/* Animated background gradient */}
            <div className="absolute inset-0 opacity-20">
                <div className={cn(
                    'absolute -right-8 -top-8 h-32 w-32 rounded-full blur-3xl',
                    status === 'nominal' && 'bg-success',
                    status === 'warning' && 'bg-warning',
                    status === 'critical' && 'bg-critical'
                )} />
            </div>
        </motion.div>
    );
}
