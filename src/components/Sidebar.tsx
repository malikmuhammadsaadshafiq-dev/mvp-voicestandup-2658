'use client';

import { cn } from '@/lib/utils';
import { 
  Mic, 
  LayoutDashboard, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Radio
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: 'home' | 'dashboard' | 'settings') => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed }: SidebarProps) {
  const navItems = [
    { id: 'home', label: 'Standups', icon: Mic },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <aside 
      className={cn(
        "h-screen bg-bg-raised border-r border-border-default flex flex-col transition-all duration-150 ease-out",
        collapsed ? "w-12" : "w-60"
      )}
    >
      <div className="h-12 border-b border-border-default flex items-center px-3">
        <div className="flex items-center gap-2 text-accent">
          <Radio className="w-5 h-5 flex-shrink-0" />
          {!collapsed && (
            <span className="font-semibold text-sm tracking-tight text-text-primary">
              VoiceStandup
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 py-2 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-2 py-1.5 rounded-6 text-sm font-medium transition-colors interactive",
                isActive 
                  ? "bg-accent/10 text-accent" 
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-2 border-t border-border-default">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-1.5 rounded-6 text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}