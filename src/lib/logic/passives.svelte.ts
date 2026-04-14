import { economy } from './economy.svelte';
import type { PassiveItem } from './types';

export class PassiveManager {
    items = $state<PassiveItem[]>([
        { id: 'red-label', name: 'Red Label', description: 'Ingreso pasivo básico de bar.', baseCost: 5, baseIncome: 0.05, count: 0 },
        { id: 'malboro', name: 'Malboro', description: 'Venta de cigarrillos en barra.', baseCost: 25, baseIncome: 0.25, count: 0 },
        { id: 'jack-daniels', name: 'Jack Daniels', description: 'Whisky premium para clientes VIP.', baseCost: 100, baseIncome: 1.25, count: 0 },
    ]);

    get passiveIncomeRate() {
        return this.items.reduce((acc, item) => {
            const count = Number(item.count) || 0;
            return acc + (item.baseIncome * count);
        }, 0);
    }

    getCost(item: PassiveItem) {
        return Number((item.baseCost * Math.pow(1.2, item.count)).toFixed(2));
    }

    buyItem(id: string) {
        const item = this.items.find(i => i.id === id);
        if (item) {
            const cost = this.getCost(item);
            if (economy.spendMoney(cost)) {
                item.count++;
                return true;
            }
        }
        return false;
    }

    constructor() {
        // Start income tick
        setInterval(() => {
            economy.addMoney(this.passiveIncomeRate);
        }, 1000);
    }
}

export const passives = new PassiveManager();
if (typeof window !== 'undefined') (window as any).passives = passives;
