import { Snowflake, ChefHat, Flame, Lightbulb, Shirt, Tv, Zap, Sun, type LucideIcon } from 'lucide-react';
import type { ApplianceCategory } from '../types';

interface CategoryStyle {
  icon: LucideIcon;
  color: string;
}

const categoryStyles: Record<ApplianceCategory, CategoryStyle> = {
  cooling: { icon: Snowflake, color: '#5E5CE6' },
  kitchen: { icon: ChefHat, color: '#FF9500' },
  water_heating: { icon: Flame, color: '#FF3B30' },
  lighting: { icon: Lightbulb, color: '#E6A400' },
  laundry: { icon: Shirt, color: '#30B0C7' },
  entertainment: { icon: Tv, color: '#AF52DE' },
  other: { icon: Zap, color: '#8E8E93' },
  seasonal: { icon: Sun, color: '#FF9500' },
};

export function getCategoryStyle(category: ApplianceCategory): CategoryStyle {
  return categoryStyles[category] ?? categoryStyles.other;
}

export function categoryTint(color: string): string {
  return `${color}26`;
}
