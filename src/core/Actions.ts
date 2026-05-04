import { EconomyManager } from './Economy';
import { UpgradeManager, UpgradeType } from './Upgrades';
import { GameState } from './GameState';
import { PermanentPassiveManager } from './PermanentPassives';
import { SupplyManager } from './Passives';
import { eventBus } from './EventEmitter';

export class GameActions {
  constructor(
    private economy: EconomyManager,
    private upgrades: UpgradeManager,
    private gameState: GameState,
    private permanentPassives: PermanentPassiveManager,
    private supplies: SupplyManager
  ) {}

  public handleFlipResult(result: 'heads' | 'tails') {
    let finalResult = result;

    // Venda de la Justicia: 10% chance to convert tails to heads
    if (finalResult === 'tails' && this.permanentPassives.isOwned('venda-justicia')) {
      if (Math.random() < 0.1) {
        finalResult = 'heads';
      }
    }

    // Record flip for cursed gems streak
    this.economy.recordFlip(finalResult, {
      streakBonus: this.permanentPassives.getModifier('streak_multiplier'),
      gemRequirement: Math.max(1, 5 - this.permanentPassives.getModifier('gem_gain_boost')),
      mercyModifier: this.permanentPassives.getModifier('mercy_income'),
      doubleHeads: this.permanentPassives.isOwned('dados-trucados')
    });

    if (finalResult === 'heads') {
      this.gameState.onCara();

      const income = this.upgrades.calculateIncome({
        supplyMultiplier: this.supplies.isEffectActive('double_money') ? 2 : 1,
        permanentMultiplier: 1 + this.permanentPassives.getModifier('base_income_boost')
      });

      let finalIncome = income;
      // Ojo de la Tormenta: massive bonus every 10 streak
      if (this.economy.totalHeadsStreak.value > 0 && 
          this.economy.totalHeadsStreak.value % 10 === 0 && 
          this.permanentPassives.isOwned('ojo-tormenta')) {
        finalIncome *= 10;
      }

      this.economy.addMoney(finalIncome);
      return finalIncome;
    }
    return 0;
  }

  public buyUpgrade(type: UpgradeType) {
    if (this.upgrades.isMaxed(type)) return false;

    const cost = this.upgrades.getCost(type);
    if (this.economy.spendMoney(cost)) {
      if (type === 'income') this.upgrades.incomeLevel.value++;
      else if (type === 'speed') this.upgrades.speedLevel.value++;
      else if (type === 'prob') this.upgrades.probLevel.value++;
      
      eventBus.emit('UPGRADE_PURCHASED', type);
      return true;
    }
    return false;
  }

  public activateSupply(id: string) {
    return this.supplies.activateSupply(id, (cost) => this.economy.spendCursedGems(cost));
  }

  public buyPermanentPassive(id: string) {
    const item = this.permanentPassives.shopItems.value.find(i => i.id === id);
    if (item && !this.permanentPassives.isOwned(id)) {
      if (this.economy.spendCursedGems(item.gemCost)) {
        this.permanentPassives.addPassive(id);
        return true;
      }
    }
    return false;
  }
}
