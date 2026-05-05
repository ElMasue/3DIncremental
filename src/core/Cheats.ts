import { App } from '../App';

export class CheatManager {
    constructor(private app: App) {}

    public setMoney(amount: number) {
        this.app.economy.money.value = amount;
        console.log(`[CHEAT] Money set to ${amount}`);
    }

    public addMoney(amount: number) {
        this.app.economy.addMoney(amount);
        console.log(`[CHEAT] Added ${amount} money`);
    }

    public setGems(amount: number) {
        this.app.economy.cursedGems.value = amount;
        console.log(`[CHEAT] Gems set to ${amount}`);
    }

    public addGems(amount: number) {
        this.app.economy.addCursedGems(amount);
        console.log(`[CHEAT] Added ${amount} gems`);
    }

    public setUpgradeLevel(type: 'income' | 'speed' | 'prob', level: number) {
        if (type === 'income') this.app.upgrades.incomeLevel.value = level;
        if (type === 'speed') this.app.upgrades.speedLevel.value = level;
        if (type === 'prob') this.app.upgrades.probLevel.value = level;
        console.log(`[CHEAT] Upgrade ${type} set to level ${level}`);
    }

    public maxUpgrades() {
        this.app.upgrades.incomeLevel.value = 100;
        this.app.upgrades.speedLevel.value = this.app.upgrades.MAX_SPEED_LEVEL;
        this.app.upgrades.probLevel.value = this.app.upgrades.MAX_PROB_LEVEL;
        console.log(`[CHEAT] Upgrades maxed out`);
    }

    public unlockAllPassives() {
        this.app.permanentPassives.items.forEach(item => {
            this.app.permanentPassives.addPassive(item.id);
        });
        console.log(`[CHEAT] All permanent passives unlocked`);
    }

    public skipDeadline() {
        this.app.gameState.triggerMafiaVictory();
        console.log(`[CHEAT] Deadline skipped/completed`);
    }

    public help() {
        console.log(`
Available Cheats:
- game.setMoney(amount)
- game.addMoney(amount)
- game.setGems(amount)
- game.addGems(amount)
- game.setUpgradeLevel('income'|'speed'|'prob', level)
- game.maxUpgrades()
- game.unlockAllPassives()
- game.skipDeadline()
        `);
    }
}
