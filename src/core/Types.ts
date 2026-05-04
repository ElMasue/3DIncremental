export type SupplyEffect = 'double_money' | 'super_speed' | 'luck_boost';

export interface SupplyItem {
  id: string;
  name: string;
  description: string;
  gemCost: number;
  duration: number; // in seconds
  effectType: SupplyEffect;
}

export type UpgradeType = 'income' | 'speed' | 'prob';

export type PermanentEffectType =
  | 'base_income_boost'
  | 'base_speed_boost'
  | 'base_luck_boost'
  | 'gem_gain_boost'
  | 'mafia_timer_boost'
  | 'mafia_discount'
  | 'streak_multiplier'
  | 'mercy_income'
  | 'gem_double_chance'
  | 'interest_income';

export interface PermanentEffect {
  type: PermanentEffectType;
  value: number;
}

export interface PermanentPassiveItem {
  id: string;
  name: string;
  description: string;
  gemCost: number;
  effects: PermanentEffect[];
}

export interface PassiveSynergy {
  id: string;
  name: string;
  description: string;
  requiredIds: string[];
  bonusType: PermanentEffectType;
  bonusValue: number;
}

export type CoinResult = 'heads' | 'tails';
