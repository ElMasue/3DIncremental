import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameState } from '../core/GameState';
import { EconomyManager } from '../core/Economy';
import { DialogueManager } from '../core/Dialogue';
import { ThreeView } from '../view/ThreeView';
import { UpgradeManager } from '../core/Upgrades';
import { GameActions } from '../core/Actions';
import { SupplyManager } from '../core/Passives';

describe('Bug Regressions', () => {
  let economy: EconomyManager;
  let gameState: GameState;
  let dialogue: DialogueManager;
  let upgrades: UpgradeManager;
  let supplies: SupplyManager;
  let actions: GameActions;
  let threeView: ThreeView;

  beforeEach(() => {
    economy = new EconomyManager();
    gameState = new GameState(economy);
    dialogue = new DialogueManager();
    upgrades = new UpgradeManager();
    supplies = new SupplyManager();
    
    // Mock for actions dependencies
    const pp: any = { 
        getModifier: () => 0, 
        isOwned: () => false,
        shopItems: { value: [] }
    };
    
    actions = new GameActions(economy, upgrades, gameState, pp, supplies);
    threeView = new ThreeView(gameState, dialogue, upgrades, actions);
  });

  it('FIX: Mafia event should NOT trigger immediately after entering perks phase', () => {
    gameState.startGame();
    gameState.update(30); // Triggers event
    expect(gameState.eventState.value).toBe('playing_event');

    gameState.enterPerksPhase();
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.isPerksCameraActive.value).toBe(true);

    // Update again - should NOT trigger event because we are in perks phase
    gameState.update(10);
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.timeUntilEvent.value).toBe(30); // Should have been reset in triggerMafiaEvent
  });

  it('FIX: ThreeView properties should be reactive Stores', () => {
    expect(typeof threeView.viewMode.subscribe).toBe('function');
    expect(typeof threeView.lightingMode.subscribe).toBe('function');
    expect(typeof threeView.isBartenderEditing.subscribe).toBe('function');

    let modeChanged = false;
    threeView.viewMode.subscribe(() => { modeChanged = true; });
    threeView.switchViewMode('game');
    expect(modeChanged).toBe(true);
    expect(threeView.viewMode.value).toBe('game');
  });

  it('FIX: GameState should automatically win deadline when money goal is reached', () => {
    gameState.startDeadline({ maxMoney: 10, discount: 0, timeBoost: 0 });
    // Goal is 20
    expect(gameState.targetGoal.value).toBe(20);
    expect(gameState.eventState.value).toBe('deadline_active');

    economy.addMoney(20);
    // Should have triggered winDeadline automatically via subscription
    expect(gameState.eventState.value).toBe('idle');
    expect(gameState.isPerksCameraActive.value).toBe(true);
  });

  it('FIX: DialogueManager properties should have correct names', () => {
    expect(dialogue.currentNode).toBeDefined();
    expect(dialogue.isOpen).toBeDefined();
  });
});
