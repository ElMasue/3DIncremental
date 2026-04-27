import { permanentPassives } from './permanentPassives.svelte';

export class EconomyManager {
    money = $state(0.10);
    maxMoneyReached = $state(0.10);
    cursedGems = $state(0);
    headsStreak = $state(0);
    
    addMoney(amount: number) {
        this.money += Number(amount) || 0;
        if (this.money > this.maxMoneyReached) {
            this.maxMoneyReached = this.money;
        }
    }

    spendMoney(amount: number): boolean {
        const numericAmount = Number(amount) || 0;
        if (this.money >= numericAmount) {
            this.money -= numericAmount;
            return true;
        }
        return false;
    }

    spendCursedGems(amount: number): boolean {
        const numericAmount = Math.floor(Number(amount) || 0);
        if (this.cursedGems >= numericAmount) {
            this.cursedGems -= numericAmount;
            return true;
        }
        return false;
    }

    addCursedGems(amount: number) {
        this.cursedGems += Math.floor(Number(amount) || 0);
    }

    recordFlip(result: 'cara' | 'cruz') {
        if (result === 'cara') {
            this.headsStreak++;
            const requirement = Math.max(1, 5 - permanentPassives.getModifier('gem_gain_boost'));
            if (this.headsStreak >= requirement) {
                this.addCursedGems(1);
                this.headsStreak = 0;
            }
        } else {
            this.headsStreak = 0;
        }
    }

    reset() {
        this.money = 0.10;
        this.maxMoneyReached = 0.10;
        this.cursedGems = 0;
        this.headsStreak = 0;
    }
}

export const economy = new EconomyManager();
if (typeof window !== 'undefined') (window as any).economy = economy;
