'use client';

import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  icon: LucideIcon;
}

export function StatsCard({ title, value, trend, trendUp, icon: Icon }: StatsCardProps) {
  return (
    <div className="bg-bg-raised border border-border-default rounded-8 p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 bg-accent/10 rounded-6">
          <Icon className="w-4 h-4 text-accent" />
        </div>
        {trend && (
          <span className={cn(
            "text-2xs font-medium",
            trendUp ? "text-success" : "text-text-secondary"
          )}>
            {trend}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <div className="text-2xl font-semibold text-text-primary tabular-nums">
          {value}
        </div>
        <div className="text-xs text-text-secondary">
          {title}
        </div>
      </div>
    </div>
  );
}