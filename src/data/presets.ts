import type { ApplianceCategory } from '../types';

export interface AppliancePreset {
  id: string;
  name: string;
  category: ApplianceCategory;
  defaultWattage: number;
  wattageRange: [number, number];
  defaultDailyHours: number;
  icon: string;
  tip: string;
  /** True for appliance types that carry a BEE star rating in India (defaultWattage is the 3-star baseline) */
  hasStarRating?: boolean;
}

export const appliancePresets: AppliancePreset[] = [
  // Cooling
  {
    id: 'ceiling-fan',
    name: 'Ceiling Fan',
    category: 'cooling',
    defaultWattage: 75,
    wattageRange: [50, 100],
    defaultDailyHours: 10,
    icon: '🌀',
    tip: 'Use fan at medium speed — saves 30% energy vs full speed with minimal comfort difference.',
  },
  {
    id: 'table-fan',
    name: 'Table Fan',
    category: 'cooling',
    defaultWattage: 50,
    wattageRange: [35, 70],
    defaultDailyHours: 8,
    icon: '🌀',
    tip: 'Place table fan near windows in evening to pull in cool air.',
  },
  {
    id: 'air-cooler',
    name: 'Air Cooler',
    category: 'cooling',
    defaultWattage: 200,
    wattageRange: [150, 300],
    defaultDailyHours: 6,
    icon: '❄️',
    tip: 'Keep cooler in a ventilated area and add ice for better cooling at lower power.',
  },
  {
    id: 'ac-1ton',
    name: 'AC (1 Ton)',
    category: 'cooling',
    defaultWattage: 1200,
    wattageRange: [1000, 1500],
    defaultDailyHours: 4,
    hasStarRating: true,
    icon: '❄️',
    tip: 'Set AC to 24-26°C — each degree lower uses ~6% more energy.',
  },
  {
    id: 'exhaust-fan',
    name: 'Exhaust Fan',
    category: 'cooling',
    defaultWattage: 40,
    wattageRange: [25, 60],
    defaultDailyHours: 2,
    icon: '💨',
    tip: 'Use exhaust fan while cooking to remove heat quickly.',
  },

  // Kitchen
  {
    id: 'refrigerator',
    name: 'Refrigerator',
    category: 'kitchen',
    defaultWattage: 150,
    wattageRange: [100, 250],
    defaultDailyHours: 24,
    hasStarRating: true,
    icon: '🧊',
    tip: 'Keep fridge at 3-4°C and freezer at -18°C. Defrost regularly for efficiency.',
  },
  {
    id: 'mixer-grinder',
    name: 'Mixer Grinder',
    category: 'kitchen',
    defaultWattage: 750,
    wattageRange: [500, 1000],
    defaultDailyHours: 0.5,
    icon: '🔄',
    tip: 'Grind in batches rather than multiple short runs.',
  },
  {
    id: 'microwave',
    name: 'Microwave',
    category: 'kitchen',
    defaultWattage: 1200,
    wattageRange: [800, 1500],
    defaultDailyHours: 0.5,
    icon: '📦',
    tip: 'Use microwave instead of oven for small meals — uses 75% less energy.',
  },
  {
    id: 'induction-stove',
    name: 'Induction Stove',
    category: 'kitchen',
    defaultWattage: 1800,
    wattageRange: [1200, 2200],
    defaultDailyHours: 1,
    icon: '🔥',
    tip: 'Use matching pot size — small pots on large burners waste energy.',
  },
  {
    id: 'electric-kettle',
    name: 'Electric Kettle',
    category: 'kitchen',
    defaultWattage: 1500,
    wattageRange: [1000, 2000],
    defaultDailyHours: 0.5,
    icon: '☕',
    tip: 'Only boil the water you need — don\'t fill to capacity every time.',
  },
  {
    id: 'water-purifier',
    name: 'Water Purifier',
    category: 'kitchen',
    defaultWattage: 60,
    wattageRange: [40, 80],
    defaultDailyHours: 1,
    icon: '💧',
    tip: 'Clean RO membrane regularly to maintain flow and reduce power consumption.',
  },

  // Water Heating
  {
    id: 'geyser-storage',
    name: 'Geyser (Storage)',
    category: 'water_heating',
    defaultWattage: 2000,
    wattageRange: [1500, 3000],
    defaultDailyHours: 1,
    hasStarRating: true,
    icon: '🚿',
    tip: 'Heat water only for the time needed. Turn off geyser after morning bath.',
  },
  {
    id: 'geyser-instant',
    name: 'Geyser (Instant)',
    category: 'water_heating',
    defaultWattage: 3000,
    wattageRange: [2500, 4500],
    defaultDailyHours: 0.5,
    icon: '🚿',
    tip: 'Instant geysers are efficient for quick use — avoid keeping on standby.',
  },

  // Lighting
  {
    id: 'led-bulb',
    name: 'LED Bulb',
    category: 'lighting',
    defaultWattage: 9,
    wattageRange: [5, 15],
    defaultDailyHours: 8,
    icon: '💡',
    tip: 'LED bulbs use 80% less energy than incandescent — replace all old bulbs.',
  },
  {
    id: 'tube-light',
    name: 'Tube Light (LED)',
    category: 'lighting',
    defaultWattage: 36,
    wattageRange: [18, 44],
    defaultDailyHours: 8,
    icon: '💡',
    tip: 'Use tube lights in common areas with motion sensors where possible.',
  },

  // Laundry
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    category: 'laundry',
    defaultWattage: 500,
    wattageRange: [300, 800],
    defaultDailyHours: 1,
    hasStarRating: true,
    icon: '👕',
    tip: 'Wash full loads only — half loads use nearly the same energy.',
  },
  {
    id: 'iron',
    name: 'Iron',
    category: 'laundry',
    defaultWattage: 1200,
    wattageRange: [800, 1800],
    defaultDailyHours: 0.5,
    icon: '👔',
    tip: 'Iron clothes in batches while the iron is hot — avoid repeated heating.',
  },

  // Entertainment
  {
    id: 'tv-led',
    name: 'TV (LED)',
    category: 'entertainment',
    defaultWattage: 100,
    wattageRange: [60, 150],
    defaultDailyHours: 6,
    icon: '📺',
    tip: 'Reduce brightness to 60-70% — saves energy and is easier on eyes.',
  },
  {
    id: 'set-top-box',
    name: 'Set-Top Box',
    category: 'entertainment',
    defaultWattage: 30,
    wattageRange: [20, 50],
    defaultDailyHours: 6,
    icon: '📡',
    tip: 'Turn off set-top box at the wall when not watching — it uses power on standby.',
  },

  // Other
  {
    id: 'wifi-router',
    name: 'Wi-Fi Router',
    category: 'other',
    defaultWattage: 15,
    wattageRange: [8, 25],
    defaultDailyHours: 24,
    icon: '📶',
    tip: 'Keep router in open area for better signal — reduces need for repeaters.',
  },
  {
    id: 'water-pump',
    name: 'Water Pump/Motor',
    category: 'other',
    defaultWattage: 750,
    wattageRange: [500, 1500],
    defaultDailyHours: 1,
    icon: '🚰',
    tip: 'Run pump during off-peak hours (early morning) for better pressure and potential savings.',
  },
  {
    id: 'mobile-charger',
    name: 'Mobile Charger',
    category: 'other',
    defaultWattage: 10,
    wattageRange: [5, 20],
    defaultDailyHours: 2,
    icon: '📱',
    tip: 'Unplug charger when not charging — chargers draw power even when idle.',
  },
];

export const categoryNames: Record<ApplianceCategory, string> = {
  cooling: 'Cooling',
  kitchen: 'Kitchen',
  water_heating: 'Water Heating',
  lighting: 'Lighting',
  laundry: 'Laundry & Cleaning',
  entertainment: 'Entertainment',
  other: 'Other',
  seasonal: 'Seasonal',
};

export const categoryIcons: Record<ApplianceCategory, string> = {
  cooling: '❄️',
  kitchen: '🍳',
  water_heating: '🚿',
  lighting: '💡',
  laundry: '👕',
  entertainment: '📺',
  other: '⚡',
  seasonal: ' seasonal',
};

export const escomNames: Record<string, string> = {
  BESCOM: 'BESCOM (Bangalore)',
  MESCOM: 'MESCOM (Mangalore)',
  CESC: 'CESC (Chamundeshwari)',
  HESCOM: 'HESCOM (Hubballi)',
  GESCOM: 'GESCOM (Gulbarga)',
  other: 'Other',
};
