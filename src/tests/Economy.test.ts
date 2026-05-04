import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EconomyManager } from '../core/Economy';

describe('EconomyManager', () => {
  let economy: EconomyManager;

  beforeEach(() => {
    economy = new EconomyManager();
  });

  it('should initialize with default values', () => {
    expect(economy.money.value).toBe(0.10);
    expect(economy.maxMoneyReached.value).toBe(0.10);
    expect(economy.cursedGems.value).toBe(0);
    expect(economy.headsStreak.value).toBe(0);
  });

  it('should add money and update max money reached', () => {
    economy.addMoney(0.50);
    expect(economy.money.value).toBeCloseTo(0.60);
    expect(economy.maxMoneyReached.value).toBeCloseTo(0.60);

    economy.addMoney(-0.20);
    expect(economy.money.value).toBeCloseTo(0.40);
    expect(economy.maxMoneyReached.value).toBeCloseTo(0.60);
  });

  it('should apply streak multiplier to money added', () => {
    // 1.0 * (1 + 2 * 0.1) = 1.2
    economy.headsStreak.value = 2;
    economy.addMoney(1.0, 1.2); 
    expect(economy.money.value).toBe(1.30); // 0.10 initial + 1.2
  });

  it('should spend money if sufficient funds', () => {
    economy.money.value = 1.0;
    const success = economy.spendMoney(0.5);
    expect(success).toBe(true);
    expect(economy.money.value).toBe(0.5);
  });

  it('should not spend money if insufficient funds', () => {
    economy.money.value = 0.2;
    const success = economy.spendMoney(0.5);
    expect(success).toBe(false);
    expect(economy.money.value).toBe(0.2);
  });

  it('should add cursed gems with possible double chance', () => {
    // No double chance
    economy.addCursedGems(1, 0);
    expect(economy.cursedGems.value).toBe(1);

    // 100% double chance
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // 0.5 < 1.0
    economy.addCursedGems(1, 1.0);
    expect(economy.cursedGems.value).toBe(3); // 1 + 2
  });

  it('should record heads flip and increase streak', () => {
    economy.recordFlip('heads', { streakBonus: 0, gemRequirement: 5, mercyModifier: 0, doubleHeads: false });
    expect(economy.headsStreak.value).toBe(1);
    expect(economy.cursedGems.value).toBe(0);
  });

  it('should award cursed gem on enough heads streak', () => {
    const config = { streakBonus: 0, gemRequirement: 5, mercyModifier: 0, doubleHeads: false };
    for (let i = 0; i < 4; i++) {
      economy.recordFlip('heads', config);
    }
    expect(economy.cursedGems.value).toBe(0);
    expect(economy.headsStreak.value).toBe(4);

    economy.recordFlip('heads', config); // 5th
    expect(economy.cursedGems.value).toBe(1);
    expect(economy.headsStreak.value).toBe(0);
  });

  it('should apply mercy income on tails', () => {
    economy.money.value = 0;
    economy.recordFlip('tails', { streakBonus: 0, gemRequirement: 5, mercyModifier: 0.05, doubleHeads: false });
    // 0.01 * 0.05 * 10 = 0.005
    expect(economy.money.value).toBeCloseTo(0.005);
  });
});
