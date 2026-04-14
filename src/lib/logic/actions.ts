import { economy } from './economy.svelte';
import { upgrades } from './upgrades.svelte';
import type { CoinResult } from './coinFlip';

export function handleFlipResult(result: CoinResult) {
    if (result === 'cara') {
        const income = upgrades.generateIncome();
        economy.addMoney(income);
        return income;
    }
    return 0;
}
