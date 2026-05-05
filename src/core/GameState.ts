import { Store } from './Store';
import { eventBus } from './EventEmitter';

export type GameEventState = 'idle' | 'playing_event' | 'deadline_active';
export type MafiaMode = 'intro' | 'victory';

export class GameState {
  public readonly eventState = new Store<GameEventState>('idle');
  public readonly mafiaMode = new Store<MafiaMode>('intro');
  public readonly timeUntilEvent = new Store<number>(30);
  public readonly deadlineTime = new Store<number>(5 * 60);
  public readonly targetGoal = new Store<number>(0);
  public readonly cursedShopUnlocked = new Store<boolean>(false);
  public readonly isPerksCameraActive = new Store<boolean>(false);
  private eventAccumulator: number = 0;
  private deadlineAccumulator: number = 0;

  constructor(private economy: any) {
    // Subscription removed to avoid immediate victory
  }

  public update(delta: number) {
    if (this.eventState.value === 'idle' && !this.isPerksCameraActive.value) {
      this.updateEventTimer(delta);
    } else if (this.eventState.value === 'deadline_active') {
      this.updateDeadlineTimer(delta);
    }
  }

  private updateEventTimer(delta: number) {
    this.eventAccumulator += delta;
    while (this.eventAccumulator >= 1) {
      this.eventAccumulator -= 1;
      this.timeUntilEvent.value--;
      if (this.timeUntilEvent.value <= 0) {
        this.triggerMafiaEvent();
        break;
      }
    }
  }

  private updateDeadlineTimer(delta: number) {
    this.deadlineAccumulator += delta;
    while (this.deadlineAccumulator >= 1) {
      this.deadlineAccumulator -= 1;
      this.deadlineTime.value--;
      if (this.deadlineTime.value <= 0) {
        if (this.economy.money.value >= this.targetGoal.value) {
          this.triggerMafiaVictory();
        } else {
          this.failDeadline();
        }
        break;
      }
    }
  }

  startGame() {
    if (this.eventState.value !== 'idle') return;
    this.timeUntilEvent.value = 15;
    this.eventAccumulator = 0;
  }

  triggerMafiaEvent() {
    this.mafiaMode.value = 'intro';
    this.eventState.value = 'playing_event';
    this.timeUntilEvent.value = 30; // Reset for next cycle
    this.eventAccumulator = 0;
    eventBus.emit('DIALOGUE_STARTED', 'mafia');
  }

  triggerMafiaVictory() {
    this.mafiaMode.value = 'victory';
    this.eventState.value = 'playing_event';
    eventBus.emit('DIALOGUE_STARTED', 'mafia_victory');
  }

  enterPerksPhase() {
    this.eventState.value = 'idle';
    this.isPerksCameraActive.value = true;
    this.cursedShopUnlocked.value = true;
    eventBus.emit('UPGRADE_PURCHASED', 'refresh_cursed_shop');
  }

  exitPerksPhase() {
    this.isPerksCameraActive.value = false;
    this.startDeadline();
  }

  startDeadline(config: { maxMoney?: number, discount?: number, timeBoost?: number } = {}) {
    this.eventState.value = 'deadline_active';
    this.deadlineAccumulator = 0;
    
    const maxMoney = config.maxMoney ?? this.economy.maxMoneyReached.value;
    const discount = config.discount ?? 0;
    const timeBoost = config.timeBoost ?? 0;

    const baseGoal = Math.max(10, maxMoney * 2);
    this.targetGoal.value = baseGoal * (1 - discount);
    this.deadlineTime.value = 300 + timeBoost; // 5 minutes
    
    eventBus.emit('GAME_START'); 
  }

  onCara() {
    if (this.eventState.value === 'deadline_active') {
      // Logic for Eternal Sand
    }
  }


  failDeadline() {
    this.fullGameReset();
  }

  fullGameReset() {
    this.eventState.value = 'idle';
    this.targetGoal.value = 0;
    this.cursedShopUnlocked.value = false;
    this.isPerksCameraActive.value = false;

    this.eventAccumulator = 0;
    this.deadlineAccumulator = 0;

    eventBus.emit('GAME_OVER');
  }
}
