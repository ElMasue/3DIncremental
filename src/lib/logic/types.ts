export interface PassiveItem {
    id: string;
    name: string;
    description: string;
    baseCost: number;
    baseIncome: number;
    count: number;
}

export type UpgradeType = 'income' | 'speed' | 'prob';
