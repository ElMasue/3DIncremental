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

export type PermanentEffectType = 'base_income_boost' | 'base_speed_boost' | 'base_luck_boost' | 'gem_gain_boost';

export interface PermanentPassiveItem {
    id: string;
    name: string;
    description: string;
    gemCost: number;
    effectType: PermanentEffectType;
    value: number; // Multiplier or flat addition
}

export interface PassiveSynergy {
    id: string;
    name: string;
    description: string;
    requiredIds: string[];
    bonusType: PermanentEffectType;
    bonusValue: number;
}
