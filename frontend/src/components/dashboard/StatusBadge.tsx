import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface StatusBadgeProps {
    status: 'nominal' | 'warning' | 'critical' | 'offline';
    label?: string;
    pulse?: boolean;
    className?: string;
}

export function StatusBadge({ status, label, pulse = false, className }: StatusBadgeProps) {
    const statusConfig = {
        nominal: {
            bg: 'bg-success/10',
            text: 'text-success',
            dot: 'bg-success',
            label: 'Nominal',
        },
        warning: {
            bg: 'bg-warning/10',
            text: 'text-warning',
            dot: 'bg-warning',
            label: 'Warning',
        },
        critical: {
            bg: 'bg-critical/10',
            text: 'text-critical',
            dot: 'bg-critical',
            label: 'Critical',
        },
        offline: {
            bg: 'bg-muted/20',
            text: 'text-muted-foreground',
            dot: 'bg-muted-foreground',
            label: 'Offline',
        },
    };

    const config = statusConfig[status];

    return (
        <div
            className={cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-1',
                config.bg,
                className
            )}
        >
            <span className="relative flex h-2 w-2">
                {pulse && (
                    <motion.span
                        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className={cn('absolute inline-flex h-full w-full rounded-full opacity-75', config.dot)}
                    />
                )}
                <span className={cn('relative inline-flex h-2 w-2 rounded-full', config.dot)} />
            </span>
            <span className={cn('text-xs font-medium uppercase tracking-wider', config.text)}>
                {label || config.label}
            </span>
        </div>
    );
}
