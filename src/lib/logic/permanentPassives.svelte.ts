import { economy } from './economy.svelte';
import type { PermanentPassiveItem, PassiveSynergy, PermanentEffectType } from './types';

export class PermanentPassiveManager {
    items = $state<PermanentPassiveItem[]>([
        { 
            id: 'anillo-sombras', 
            name: 'Anillo de Sombras', 
            description: '+20% de ingresos de dinero.', 
            gemCost: 10, 
            effectType: 'base_income_boost', 
            value: 0.2 
        },
        { 
            id: 'reloj-maldito', 
            name: 'Reloj Maldito', 
            description: '+15% de velocidad de giro.', 
            gemCost: 15, 
            effectType: 'base_speed_boost', 
            value: 0.15 
        },
        { 
            id: 'ojo-muerto', 
            name: 'Ojo del Muerto', 
            description: '+5% de probabilidad de cara.', 
            gemCost: 12, 
            effectType: 'base_luck_boost', 
            value: 0.05 
        },
        { 
            id: 'caliz-sangre', 
            name: 'Cáliz de Sangre', 
            description: 'Las gemas malditas se obtienen un 66% más rápido (cada 3 caras).', 
            gemCost: 20, 
            effectType: 'gem_gain_boost', 
            value: 2 // reduction from 5 to 3
        }
    ]);

    synergies = $state<PassiveSynergy[]>([
        {
            id: 'legado-sombras',
            name: 'Legado de Sombras',
            description: 'Anillo + Cáliz: +50% de ingresos totales.',
            requiredIds: ['anillo-sombras', 'caliz-sangre'],
            bonusType: 'base_income_boost',
            bonusValue: 0.5
        },
        {
            id: 'destino-cruel',
            name: 'Destino Cruel',
            description: 'Reloj + Ojo: +25% de velocidad total.',
            requiredIds: ['reloj-maldito', 'ojo-muerto'],
            bonusType: 'base_speed_boost',
            bonusValue: 0.25
        }
    ]);

    ownedIds = $state<Set<string>>(new Set());

    isOwned(id: string): boolean {
        return this.ownedIds.has(id);
    }

    buyItem(id: string): boolean {
        const item = this.items.find(i => i.id === id);
        if (item && !this.isOwned(id)) {
            if (economy.spendCursedGems(item.gemCost)) {
                this.ownedIds.add(id);
                return true;
            }
        }
        return false;
    }

    getModifier(type: PermanentEffectType): number {
        let total = 0;
        
        // Base item bonuses
        for (const item of this.items) {
            if (this.isOwned(item.id) && item.effectType === type) {
                total += item.value;
            }
        }

        // Synergy bonuses
        for (const synergy of this.synergies) {
            const hasAll = synergy.requiredIds.every(id => this.isOwned(id));
            if (hasAll && synergy.bonusType === type) {
                total += synergy.bonusValue;
            }
        }

        return total;
    }

    isSynergyActive(id: string): boolean {
        const synergy = this.synergies.find(s => s.id === id);
        return synergy ? synergy.requiredIds.every(reqId => this.isOwned(reqId)) : false;
    }

    reset() {
        this.ownedIds = new Set();
    }
}

export const permanentPassives = new PermanentPassiveManager();
if (typeof window !== 'undefined') (window as any).permanentPassives = permanentPassives;
