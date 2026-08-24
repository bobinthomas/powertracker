import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Camera, Zap, Lightbulb, BarChart3 } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/reading', icon: Camera, label: 'Log' },
  { path: '/appliances', icon: Zap, label: 'Appliances' },
  { path: '/tips', icon: Lightbulb, label: 'Tips' },
  { path: '/history', icon: BarChart3, label: 'History' },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="flex-shrink-0 border-t border-border/30 bg-bg-secondary/80 backdrop-blur-xl">
      <div className="flex items-center justify-around py-2 px-1 max-w-[480px] mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-lg
                transition-all duration-200 min-w-[56px]
                ${isActive
                  ? 'text-accent-bright'
                  : 'text-text-tertiary hover:text-text-secondary'
                }
              `}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.2 : 1.5}
                className="transition-all duration-200"
              />
              <span className={`text-[10px] font-medium tracking-wide ${isActive ? 'text-accent-bright' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
