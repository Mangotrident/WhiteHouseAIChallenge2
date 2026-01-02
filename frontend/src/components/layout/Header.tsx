import { motion } from 'framer-motion';
import { Zap, Shield, Activity } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

interface HeaderProps {
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export function Header({ riskLevel }: HeaderProps) {
    const riskToStatus = {
        low: 'nominal' as const,
        medium: 'warning' as const,
        high: 'warning' as const,
        critical: 'critical' as const,
    };

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 animate-pulse-glow rounded-lg bg-primary/20 blur-lg" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/30">
                                <Shield className="h-5 w-5 text-primary" />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight">
                                FIREWALL-GRID<span className="text-primary">+</span>
                            </h1>
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                                California Grid Defense System
                            </p>
                        </div>
                    </motion.div>

                    {/* Center Status */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="hidden md:flex items-center gap-6"
                    >
                        <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-primary" />
                            <span className="text-sm text-muted-foreground">System Status</span>
                            <StatusBadge
                                status={riskToStatus[riskLevel]}
                                label={riskLevel.toUpperCase()}
                                pulse={riskLevel === 'critical' || riskLevel === 'high'}
                            />
                        </div>
                    </motion.div>

                    {/* Right Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4"
                    >
                        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
                            <Zap className="h-3 w-3 text-primary" />
                            <span className="font-mono">LIVE</span>
                            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-mono text-muted-foreground">
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </p>
                            <p className="text-sm font-mono text-foreground">
                                {new Date().toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                })}
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </header>
    );
}
