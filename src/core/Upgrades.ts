import { Store } from './Store';

export type UpgradeType = 'income' | 'speed' | 'prob';

export class UpgradeManager {
  public readonly incomeLevel = new Store<number>(1);
  public readonly speedLevel = new Store<number>(1);
  public readonly probLevel = new Store<number>(1);
  public readonly isDeadlineActive = new Store<boolean>(false);

  readonly MAX_PROB_LEVEL = 19;
  readonly MAX_SPEED_LEVEL = 20;

  getCost(type: 'income' | 'speed' | 'prob') {
    const level = type === 'income' ? this.incomeLevel.value : 
                 type === 'speed' ? this.speedLevel.value : 
                 this.probLevel.value;
    return Number((2 * Math.pow(1.5, level - 1)).toFixed(2));
  }

  isMaxed(type: 'income' | 'speed' | 'prob') {
    if (type === 'prob') return this.probLevel.value >= this.MAX_PROB_LEVEL;
    if (type === 'speed') return this.speedLevel.value >= this.MAX_SPEED_LEVEL;
    return false;
  }

  calculateIncome(config: { supplyMultiplier: number, permanentMultiplier: number }) {
    const totalMultiplier = config.supplyMultiplier * config.permanentMultiplier;
    const min = 0.3 * this.incomeLevel.value * totalMultiplier;
    const max = 0.7 * this.incomeLevel.value * totalMultiplier;
    return Math.random() * (max - min) + min;
  }

  getFlipSpeedMultiplier(config: { supplyMultiplier: number, permanentMultiplier: number, corazonLatiente: boolean }) {
    const base = 1 + (this.speedLevel.value - 1) * 0.2;
    let pMult = config.permanentMultiplier;
    if (this.isDeadlineActive.value && config.corazonLatiente) {
      pMult += 0.5;
    }
    return base * config.supplyMultiplier * pMult;
  }

  getHeadsProbability(config: { supplyBoost: number, permanentBoost: number }) {
    const base = 0.5 + (this.probLevel.value - 1) * 0.02;
    return Math.min(0.95, base + config.supplyBoost + config.permanentBoost);
  }

  reset() {
    this.incomeLevel.value = 1;
    this.speedLevel.value = 1;
    this.probLevel.value = 1;
    this.isDeadlineActive.value = false;
  }
}
