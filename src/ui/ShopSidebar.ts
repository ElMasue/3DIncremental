import { EconomyManager } from '../core/Economy';
import { UpgradeManager, UpgradeType } from '../core/Upgrades';
import { SupplyManager } from '../core/Passives';
import { PermanentPassiveManager } from '../core/PermanentPassives';
import { GameState } from '../core/GameState';
import { DialogueManager } from '../core/Dialogue';
import { GameActions } from '../core/Actions';

export class ShopSidebar {
  private container: HTMLElement;
  private app: {
    economy: EconomyManager;
    upgrades: UpgradeManager;
    passives: SupplyManager;
    permanentPassives: PermanentPassiveManager;
    gameState: GameState;
    dialogue: DialogueManager;
    actions: GameActions;
  };

  private currentTab: 'upgrades' | 'passive' | 'cursed' = 'upgrades';
  private isOpen = false;

  constructor(parent: HTMLElement, app: any) {
    this.app = app;

    this.container = document.createElement('div');
    this.container.className = 'shop-sidebar animate-slide-right';
    this.container.style.display = 'none';
    parent.appendChild(this.container);

    this.setupSubscriptions();
  }

  public setOpen(open: boolean) {
    this.isOpen = open;
    this.container.style.display = open ? 'flex' : 'none';
    if (open) {
      this.render();
      if (this.currentTab === 'passive') {
        this.app.dialogue.startDialogue('shop_welcome');
      }
    } else {
      this.app.dialogue.close();
    }
  }

  private setupSubscriptions() {
    // Re-render on any relevant state change
    this.app.economy.money.subscribe(() => this.renderIfOpen());
    this.app.economy.cursedGems.subscribe(() => this.renderIfOpen());
    this.app.upgrades.incomeLevel.subscribe(() => this.renderIfOpen());
    this.app.upgrades.speedLevel.subscribe(() => this.renderIfOpen());
    this.app.upgrades.probLevel.subscribe(() => this.renderIfOpen());
    this.app.gameState.cursedShopUnlocked.subscribe(() => this.renderIfOpen());
    this.app.passives.activeTimers.subscribe(() => this.renderIfOpen());
    this.app.permanentPassives.ownedIds.subscribe(() => this.renderIfOpen());
  }

  private renderIfOpen() {
    if (this.isOpen) this.render();
  }

  private switchTab(tab: 'upgrades' | 'passive' | 'cursed') {
    this.currentTab = tab;
    if (tab === 'passive') {
      this.app.dialogue.startDialogue('shop_welcome');
    } else {
      this.app.dialogue.close();
    }
    this.render();
  }

  private render() {
    this.container.innerHTML = `
      <div class="shop-header">
        <h2>Mercado Oscuro</h2>
        <div class="shop-tabs">
          <button class="${this.currentTab === 'upgrades' ? 'active' : ''}" id="tab-upgrades">Mejoras</button>
          <button class="${this.currentTab === 'passive' ? 'active' : ''}" id="tab-passive">Suministros</button>
          ${this.app.gameState.cursedShopUnlocked.value ? `
            <button class="${this.currentTab === 'cursed' ? 'active' : ''}" id="tab-cursed">Objetos</button>
          ` : ''}
        </div>
      </div>
      <div class="shop-content">
        ${this.renderContent()}
      </div>
      ${this.app.gameState.isPerksCameraActive.value ? `
        <div class="footer-actions">
          <button class="continue-button" id="shop-close-btn">Cerrar y Continuar</button>
        </div>
      ` : ''}
    `;

    this.container.querySelector('#tab-upgrades')?.addEventListener('click', () => this.switchTab('upgrades'));
    this.container.querySelector('#tab-passive')?.addEventListener('click', () => this.switchTab('passive'));
    this.container.querySelector('#tab-cursed')?.addEventListener('click', () => this.switchTab('cursed'));
    this.container.querySelector('#shop-close-btn')?.addEventListener('click', () => {
        this.app.gameState.exitPerksPhase();
        this.setOpen(false);
    });

    this.attachItemEvents();
  }

  private renderContent() {
    if (this.currentTab === 'upgrades') return this.renderUpgrades();
    if (this.currentTab === 'passive') return this.renderSupplies();
    if (this.currentTab === 'cursed') return this.renderCursed();
    return '';
  }

  private renderUpgrades() {
    const types: {type: UpgradeType, name: string}[] = [
      {type: 'income', name: 'Más Dinero'},
      {type: 'speed', name: 'Velocidad'},
      {type: 'prob', name: 'Probabilidad'}
    ];

    return `
      <div class="shop-list">
        ${types.map(t => {
          const level = (this.app.upgrades as any)[`${t.type}Level`].value;
          const cost = this.app.upgrades.getCost(t.type);
          const isMaxed = this.app.upgrades.isMaxed(t.type);
          const canAfford = this.app.economy.money.value >= cost;

          return `
            <div class="shop-item">
              <div class="item-info">
                <h3>${t.name}</h3>
                <p>Nivel ${level}</p>
              </div>
              <button class="buy-button" 
                data-type="${t.type}" 
                ${isMaxed || !canAfford ? 'disabled' : ''}>
                ${isMaxed ? 'MAX' : `$${cost.toFixed(2)}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderSupplies() {
    return `
      <div class="shop-list">
        ${this.app.passives.items.map(item => {
          const timeLeft = Math.ceil(this.app.passives.getRemainingTime(item.id));
          const canAfford = this.app.economy.cursedGems.value >= item.gemCost;
          
          return `
            <div class="shop-item ${timeLeft > 0 ? 'item-active' : ''}">
              <div class="item-info">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                ${timeLeft > 0 ? `<span class="timer">Activo: ${timeLeft}s</span>` : ''}
              </div>
              <button class="buy-button gem-button" 
                data-supply-id="${item.id}"
                ${!canAfford ? 'disabled' : ''}>
                <span class="gem-icon">◈</span> ${item.gemCost}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderCursed() {
    const items = this.app.permanentPassives.shopItems.value;
    if (items.length === 0) {
      return `
        <div class="empty-shop">
          <p>No hay más objetos disponibles en este momento...</p>
          <small>Vuelve tras el próximo encuentro con la Mafia.</small>
        </div>
      `;
    }

    return `
      <div class="shop-list">
        ${items.map(item => {
          const owned = this.app.permanentPassives.isOwned(item.id);
          const canAfford = this.app.economy.cursedGems.value >= item.gemCost;

          return `
            <div class="shop-item ${owned ? 'item-active' : ''}">
              <div class="item-info">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                ${owned ? `<span class="owned-tag">Poseído</span>` : ''}
              </div>
              <button class="buy-button cursed-button" 
                data-cursed-id="${item.id}"
                ${owned || !canAfford ? 'disabled' : ''}>
                <span class="gem-icon">◈</span> ${item.gemCost}
              </button>
            </div>
          `;
        }).join('')}

        <div class="synergy-section">
          <h4>Sinergias Activas</h4>
          ${this.app.permanentPassives.synergies.map(synergy => {
            const active = this.app.permanentPassives.isSynergyActive(synergy.id);
            return `
              <div class="synergy-item ${active ? 'active' : ''}">
                <strong>${synergy.name}</strong>
                <p>${synergy.description}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  private attachItemEvents() {
    this.container.querySelectorAll('[data-type]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = (e.currentTarget as HTMLElement).dataset.type as UpgradeType;
        this.app.actions.buyUpgrade(type);
      });
    });

    this.container.querySelectorAll('[data-supply-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.supplyId!;
        if (this.app.actions.activateSupply(id)) {
            const item = this.app.passives.items.find(i => i.id === id);
            this.app.dialogue.say(`Un ${item?.name}, marchando...`);
        }
      });
    });

    this.container.querySelectorAll('[data-cursed-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.cursedId!;
        this.app.actions.buyPermanentPassive(id);
      });
    });
  }
}
