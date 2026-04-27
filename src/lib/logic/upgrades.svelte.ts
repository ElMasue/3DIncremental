import { economy } from './economy.svelte';
import { passives } from './passives.svelte';
import { permanentPassives } from './permanentPassives.svelte';

export class UpgradeManager {
    private _incomeLevel = $state(1);
    private _speedLevel = $state(1);
    private _probLevel = $state(1);

    // Getters
    get incomeLevel() { return this._incomeLevel; }
    get speedLevel() { return this._speedLevel; }
    get probLevel() { return this._probLevel; }

    // Setters with safety
    set incomeLevel(v) { this._incomeLevel = Math.max(1, Number(v) || 1); }
    set speedLevel(v) { this._speedLevel = Math.max(1, Number(v) || 1); }
    set probLevel(v) { this._probLevel = Math.max(1, Number(v) || 1); }

    // Max levels constant
    readonly MAX_PROB_LEVEL = 19;
    readonly MAX_SPEED_LEVEL = 20; // 5x speed seems like a reasonable cap

    get incomePerHeadRange() {
        const supplyMultiplier = passives.isEffectActive('double_money') ? 2 : 1;
        const permanentMultiplier = 1 + permanentPassives.getModifier('base_income_boost');
        const totalMultiplier = supplyMultiplier * permanentMultiplier;
        
        return {
            min: 0.3 * this.incomeLevel * totalMultiplier,
            max: 0.7 * this.incomeLevel * totalMultiplier
        };
    }

    generateIncome() {
        const { min, max } = this.incomePerHeadRange;
        return Math.random() * (max - min) + min;
    }

    get flipSpeedMultiplier() {
        // Higher level means faster animation (shorter duration)
        const base = 1 + (this.speedLevel - 1) * 0.2;
        const supplyMultiplier = passives.isEffectActive('super_speed') ? 2 : 1;
        const permanentMultiplier = 1 + permanentPassives.getModifier('base_speed_boost');
        
        return base * supplyMultiplier * permanentMultiplier;
    }

    get headsProbability() {
        // Start at 0.5, increase slightly with level
        const base = 0.5 + (this.probLevel - 1) * 0.02;
        const supplyBoost = passives.isEffectActive('luck_boost') ? 0.25 : 0;
        const permanentBoost = permanentPassives.getModifier('base_luck_boost');
        
        return Math.min(0.95, base + supplyBoost + permanentBoost);
    }

    getCost(type: 'income' | 'speed' | 'prob') {
        const level = Number(this[type === 'income' ? 'incomeLevel' : type === 'speed' ? 'speedLevel' : 'probLevel']) || 1;
        return Number((2 * Math.pow(1.5, level - 1)).toFixed(2));
    }

    isMaxed(type: 'income' | 'speed' | 'prob') {
        if (type === 'prob') return this.probLevel >= this.MAX_PROB_LEVEL;
        if (type === 'speed') return this.speedLevel >= this.MAX_SPEED_LEVEL;
        return false; // Income is usually infinite
    }

    buyUpgrade(type: 'income' | 'speed' | 'prob') {
        if (this.isMaxed(type)) return false;

        const cost = this.getCost(type);
        if (economy.spendMoney(cost)) {
            if (type === 'income') this.incomeLevel++;
            else if (type === 'speed') this.speedLevel++;
            else if (type === 'prob') this.probLevel++;
            return true;
        }
        return false;
    }

    reset() {
        this.incomeLevel = 1;
        this.speedLevel = 1;
        this.probLevel = 1;
    }
}

export const upgrades = new UpgradeManager();
if (typeof window !== 'undefined') (window as any).upgrades = upgrades;
