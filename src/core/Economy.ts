import { Store } from './Store';
import { eventBus } from './EventEmitter';

export class EconomyManager {
  public readonly money = new Store<number>(0.10);
  public readonly maxMoneyReached = new Store<number>(0.10);
  public readonly cursedGems = new Store<number>(0);
  public readonly headsStreak = new Store<number>(0);
  public readonly totalHeadsStreak = new Store<number>(0);

  private interestAccumulator: number = 0;

  constructor() {
    // Timer removed in favor of GameLoop
  }

  public update(delta: number) {
    this.interestAccumulator += delta;
    if (this.interestAccumulator >= 10) {
      this.interestAccumulator = 0;
      eventBus.emit('UPGRADE_PURCHASED', 'calculate_interest');
    }
  }

  addMoney(amount: number, totalMultiplier: number = 1) {
    const totalAmount = amount * totalMultiplier;
    this.money.value += Number(totalAmount) || 0;
    
    if (this.money.value > this.maxMoneyReached.value) {
      this.maxMoneyReached.value = this.money.value;
    }
    
    eventBus.emit('MONEY_CHANGED', this.money.value);
  }

  spendMoney(amount: number): boolean {
    const numericAmount = Number(amount) || 0;
    if (this.money.value >= numericAmount) {
      this.money.value -= numericAmount;
      eventBus.emit('MONEY_CHANGED', this.money.value);
      return true;
    }
    return false;
  }

  spendCursedGems(amount: number): boolean {
    const numericAmount = Math.floor(Number(amount) || 0);
    if (this.cursedGems.value >= numericAmount) {
      this.cursedGems.value -= numericAmount;
      return true;
    }
    return false;
  }

  addCursedGems(amount: number, doubleChance: number = 0) {
    let finalAmount = Math.floor(Number(amount) || 0);
    if (Math.random() < doubleChance) {
      finalAmount *= 2;
    }
    this.cursedGems.value += finalAmount;
  }

  recordFlip(result: 'heads' | 'tails', config: { streakBonus: number, gemRequirement: number, mercyModifier: number, doubleHeads: boolean }) {
    if (result === 'heads') {
      const increment = config.doubleHeads ? 2 : 1;
      this.headsStreak.value += increment;
      this.totalHeadsStreak.value += increment;

      if (this.headsStreak.value >= config.gemRequirement) {
        this.addCursedGems(1);
        this.headsStreak.value = Math.max(0, this.headsStreak.value - config.gemRequirement);
      }
    } else {
      if (config.mercyModifier > 0) {
        // Mercy: 10% of base coin value ($0.01) * modifier * 10? 
        // Original: 0.01 * modifier * 10 = 0.1 * modifier
        this.addMoney(0.1 * config.mercyModifier); 
      }
      this.headsStreak.value = 0;
      this.totalHeadsStreak.value = 0;
    }
    
    eventBus.emit('COIN_FLIP', { result, amount: 0 }); // Amount determined by actions
  }

  reset() {
    this.money.value = 0.10;
    this.maxMoneyReached.value = 0.10;
    this.cursedGems.value = 0;
    this.headsStreak.value = 0;
    this.totalHeadsStreak.value = 0;
  }
}
