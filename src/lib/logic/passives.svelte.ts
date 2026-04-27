import { economy } from './economy.svelte';
import type { SupplyItem, SupplyEffect } from './types';

export class SupplyManager {
    items = $state<SupplyItem[]>([
        { id: 'red-label', name: 'Red Label', description: 'Duplica las ganancias de dinero durante 30s.', gemCost: 1, duration: 30, effectType: 'double_money' },
        { id: 'malboro', name: 'Malboro', description: 'Duplica la velocidad de giro durante 30s.', gemCost: 2, duration: 30, effectType: 'super_speed' },
        { id: 'jack-daniels', name: 'Jack Daniels', description: 'Aumenta la probabilidad de Cara un 25% durante 30s.', gemCost: 3, duration: 30, effectType: 'luck_boost' },
    ]);

    // Track remaining time for each active effect
    activeTimers = $state<Record<string, number>>({});

    isEffectActive(effect: SupplyEffect): boolean {
        return Object.entries(this.activeTimers).some(([id, time]) => {
            const item = this.items.find(i => i.id === id);
            return item?.effectType === effect && time > 0;
        });
    }

    getRemainingTime(id: string): number {
        return this.activeTimers[id] || 0;
    }

    activateSupply(id: string) {
        const item = this.items.find(i => i.id === id);
        if (item) {
            if (economy.spendCursedGems(item.gemCost)) {
                // If already active, it resets the timer (or adds to it, but reset is simpler)
                this.activeTimers[item.id] = item.duration;
                return true;
            }
        }
        return false;
    }

    constructor() {
        // Start timer tick
        if (typeof window !== 'undefined') {
            setInterval(() => {
                for (const id in this.activeTimers) {
                    if (this.activeTimers[id] > 0) {
                        this.activeTimers[id]--;
                    }
                }
            }, 1000);
        }
    }

    reset() {
        this.activeTimers = {};
    }
}

export const passives = new SupplyManager(); 
if (typeof window !== 'undefined') (window as any).passives = passives;
