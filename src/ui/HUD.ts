import { EconomyManager } from '../core/Economy';
import { GameState } from '../core/GameState';

export class HUD {
  private container: HTMLElement;
  private economy: EconomyManager;
  private gameState: GameState;

  private moneyAmountSpan!: HTMLElement;
  private targetGroup!: HTMLElement;
  private targetAmountSpan!: HTMLElement;
  private gemsAmountSpan!: HTMLElement;
  private streakAmountSpan!: HTMLElement;
  private timerGroup!: HTMLElement;
  private timerSpan!: HTMLElement;

  constructor(parent: HTMLElement, economy: EconomyManager, gameState: GameState, onToggleSettings: () => void) {
    this.economy = economy;
    this.gameState = gameState;

    this.container = document.createElement('div');
    this.container.className = 'top-left-group';
    this.container.innerHTML = `
      <button class="gear-button" aria-label="Settings">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>

      <div class="money-group">
        <div class="money-counter animate-pop" id="money-counter">
          <span class="currency">$</span>
          <span class="amount" id="hud-money-amount">0.00</span>
          <div id="hud-target-group" style="display: none;">
            <span class="target-separator">/</span>
            <span class="currency target-color">$</span>
            <span class="amount target-color" id="hud-target-amount">0.00</span>
          </div>
        </div>

        <div class="deadline-controls animate-pop" id="hud-timer-group" style="display: none;">
          <div class="timer" id="hud-timer">
            <span class="timer-icon">⏳</span>
            <span id="hud-timer-text">0:00</span>
          </div>
        </div>
      </div>

      <div class="gems-counter animate-pop" style="animation-delay: 0.1s">
        <span class="gem-icon">◈</span>
        <span class="amount" id="hud-gems-amount">0</span>
      </div>

      <div class="streak-counter animate-pop" style="animation-delay: 0.2s">
        <span class="streak-label">COMBO</span>
        <span class="amount" id="hud-streak-amount">0</span>
        <span class="max">/5</span>
      </div>
    `;

    parent.appendChild(this.container);

    this.moneyAmountSpan = this.container.querySelector('#hud-money-amount')!;
    this.targetGroup = this.container.querySelector('#hud-target-group')!;
    this.targetAmountSpan = this.container.querySelector('#hud-target-amount')!;
    this.gemsAmountSpan = this.container.querySelector('#hud-gems-amount')!;
    this.streakAmountSpan = this.container.querySelector('#hud-streak-amount')!;
    this.timerGroup = this.container.querySelector('#hud-timer-group')!;
    this.timerSpan = this.container.querySelector('#hud-timer-text')!;

    const gearButton = this.container.querySelector('.gear-button')!;
    gearButton.addEventListener('click', onToggleSettings);

    this.setupSubscriptions();
  }

  private setupSubscriptions() {
    this.economy.money.subscribe(val => {
      this.moneyAmountSpan.textContent = val.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    });

    this.economy.cursedGems.subscribe(val => {
      this.gemsAmountSpan.textContent = val.toString();
    });

    this.economy.headsStreak.subscribe(val => {
      this.streakAmountSpan.textContent = val.toString();
    });

    this.gameState.eventState.subscribe(state => {
      const isDeadline = state === 'deadline_active';
      const moneyCounter = this.container.querySelector('#money-counter')!;
      
      if (isDeadline) {
        moneyCounter.classList.add('deadline-active');
        this.targetGroup.style.display = 'contents';
        this.timerGroup.style.display = 'flex';
      } else {
        moneyCounter.classList.remove('deadline-active');
        this.targetGroup.style.display = 'none';
        this.timerGroup.style.display = 'none';
      }
    });

    this.gameState.targetGoal.subscribe(val => {
      this.targetAmountSpan.textContent = val.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    });

    this.gameState.deadlineTime.subscribe(val => {
      const mins = Math.floor(val / 60);
      const secs = val % 60;
      this.timerSpan.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
      
      const timerDiv = this.container.querySelector('#hud-timer')!;
      if (val < 60) {
        timerDiv.classList.add('critical');
      } else {
        timerDiv.classList.remove('critical');
      }
    });
  }
}
