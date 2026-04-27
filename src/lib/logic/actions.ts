import { economy } from './economy.svelte';
import { upgrades } from './upgrades.svelte';
import { flipCoin } from './coinFlip';
import type { CoinResult } from './coinFlip';

export function handleFlipResult(result: CoinResult) {
    // Record flip for cursed gems streak
    economy.recordFlip(result);

    if (result === 'cara') {
        const income = upgrades.generateIncome();
        economy.addMoney(income);
        return income;
    }
    return 0;
}

// Global "game" object for console interaction
export const game = {
    flip: () => {
        const prob = upgrades.headsProbability;
        const result = flipCoin(prob);
        const income = handleFlipResult(result);
        console.log(`[GAME] Flip Result: ${result.toUpperCase()}${income > 0 ? ` (+$${income.toFixed(2)})` : ''}`);
        return result;
    }
};

if (typeof window !== 'undefined') (window as any).game = game;
