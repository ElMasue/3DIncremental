import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameActions } from '../core/Actions';
import { EconomyManager } from '../core/Economy';
import { UpgradeManager } from '../core/Upgrades';
import { GameState } from '../core/GameState';
import { PermanentPassiveManager } from '../core/PermanentPassives';
import { SupplyManager } from '../core/Passives';

describe('Actions', () => {
  let economy: EconomyManager;
  let upgrades: UpgradeManager;
  let gameState: GameState;
  let pp: PermanentPassiveManager;
  let supplies: SupplyManager;
  let actions: GameActions;

  beforeEach(() => {
    economy = new EconomyManager();
    upgrades = new UpgradeManager();
    gameState = new GameState(economy);
    pp = new PermanentPassiveManager();
    supplies = new SupplyManager();
    actions = new GameActions(economy, upgrades, gameState, pp, supplies);
    
    vi.spyOn(upgrades, 'calculateIncome').mockReturnValue(1.0);
  });

  it('should handle "tails" normally', () => {
    const income = actions.handleFlipResult('tails');
    expect(income).toBe(0);
    expect(economy.headsStreak.value).toBe(0);
  });

  it('should handle "heads" normally', () => {
    const onCaraSpy = vi.spyOn(gameState, 'onCara');
    const income = actions.handleFlipResult('heads');
    
    expect(income).toBe(1.0);
    expect(onCaraSpy).toHaveBeenCalled();
    expect(economy.money.value).toBe(1.10);
    expect(economy.headsStreak.value).toBe(1);
  });

  it('should apply Venda de la Justicia (tails to heads)', () => {
    vi.spyOn(pp, 'isOwned').mockImplementation((id) => id === 'venda-justicia');
    vi.spyOn(Math, 'random').mockReturnValue(0.05);

    const income = actions.handleFlipResult('tails');
    expect(income).toBe(1.0);
    expect(economy.headsStreak.value).toBe(1);
  });

  it('should not apply Venda de la Justicia if probability fails', () => {
    vi.spyOn(pp, 'isOwned').mockImplementation((id) => id === 'venda-justicia');
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const income = actions.handleFlipResult('tails');
    expect(income).toBe(0);
    expect(economy.headsStreak.value).toBe(0);
  });

  it('should apply Ojo de la Tormenta bonus on streak 10', () => {
    vi.spyOn(pp, 'isOwned').mockImplementation((id) => id === 'ojo-tormenta');
    economy.totalHeadsStreak.value = 9;
    
    const income = actions.handleFlipResult('heads');
    expect(income).toBe(10.0);
    expect(economy.money.value).toBeCloseTo(10.10);
  });

  it('should not apply Ojo de la Tormenta if streak is not 10', () => {
    vi.spyOn(pp, 'isOwned').mockImplementation((id) => id === 'ojo-tormenta');
    economy.totalHeadsStreak.value = 8;
    
    const income = actions.handleFlipResult('heads');
    expect(income).toBe(1.0);
  });
});
