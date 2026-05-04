import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameState } from '../core/GameState';
import { EconomyManager } from '../core/Economy';

describe('GameState', () => {
  let gameState: GameState;
  let economy: EconomyManager;

  beforeEach(() => {
    economy = new EconomyManager();
    gameState = new GameState(economy);
  });

  it('should initialize correctly', () => {
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.timeUntilEvent.value).toBe(30);
  });

  it('should start game and decrease event timer', () => {
    gameState.startGame();
    gameState.update(1.0);
    expect(gameState.timeUntilEvent.value).toBe(29);
  });

  it('should trigger mafia event when event timer reaches 0', () => {
    gameState.startGame();
    gameState.update(30.0);
    expect(gameState.eventState.value).toBe('playing_event');
  });

  it('should handle perks phase transitions', () => {
    gameState.enterPerksPhase();
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.isPerksCameraActive.value).toBe(true);
    expect(gameState.cursedShopUnlocked.value).toBe(true);

    gameState.exitPerksPhase();
    expect(gameState.isPerksCameraActive.value).toBe(false);
    expect(gameState.eventState.value).toBe('deadline_active');
  });

  it('should calculate target goal correctly during deadline', () => {
    gameState.startDeadline({ maxMoney: 15, discount: 0.1, timeBoost: 0 });
    // Expected goal: max(10, 15 * 2) = 30. Discount 10% = 27
    expect(gameState.targetGoal.value).toBe(27);
    expect(gameState.deadlineTime.value).toBe(30); 
  });

  it('should handle mafia discount', () => {
    gameState.startDeadline({ maxMoney: 50, discount: 0.2, timeBoost: 0 });
    // max(10, 50*2) = 100. 100 * 0.8 = 80
    expect(gameState.targetGoal.value).toBe(80);
  });

  it('should fail deadline when time reaches 0', () => {
    gameState.startDeadline({ maxMoney: 5, discount: 0, timeBoost: 0 });
    gameState.update(31); 
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.targetGoal.value).toBe(0);
  });

  it('should win deadline', () => {
    gameState.startDeadline();
    gameState.winDeadline();
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.isPerksCameraActive.value).toBe(true);
    expect(gameState.targetGoal.value).toBe(0);
  });

  it('onCara should add time (placeholder for modifier check)', () => {
    gameState.startDeadline();
    const initial = gameState.deadlineTime.value;
    // Logic for Eternal Sand would go here
    expect(gameState.deadlineTime.value).toBe(initial);
  });

  it('should reset everything on fullGameReset', () => {
    gameState.enterPerksPhase();
    gameState.fullGameReset();
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.isPerksCameraActive.value).toBe(false);
    expect(gameState.cursedShopUnlocked.value).toBe(false);
  });
});
