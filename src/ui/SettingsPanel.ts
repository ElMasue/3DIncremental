import { ThreeView } from '../view/ThreeView';

export class SettingsPanel {
  private container: HTMLElement;
  private threeView: ThreeView;
  private moveInterval: any = null;

  constructor(parent: HTMLElement, threeView: ThreeView) {
    this.threeView = threeView;

    this.container = document.createElement('div');
    this.container.className = 'settings-panel animate-in';
    this.container.style.display = 'none';
    parent.appendChild(this.container);

    this.setupSubscriptions();
  }

  public toggle() {
    const isVisible = this.container.style.display === 'flex';
    this.container.style.display = isVisible ? 'none' : 'flex';
    if (!isVisible) this.render();
  }

  private setupSubscriptions() {
    this.threeView.viewMode.subscribe(() => this.renderIfVisible());
    this.threeView.lightingMode.subscribe(() => this.renderIfVisible());
    this.threeView.isBartenderEditing.subscribe(() => this.renderIfVisible());
  }

  private renderIfVisible() {
    if (this.container.style.display === 'flex') this.render();
  }

  private render() {
    const viewMode = this.threeView.viewMode.value;
    const lightingMode = this.threeView.lightingMode.value;
    const isEditing = this.threeView.isBartenderEditing.value;

    this.container.innerHTML = `
      <h2>Ajustes de Escena</h2>
      
      <div class="setting-item">
        <span>Vista de Cámara:</span>
        <div class="toggle-group vertical">
          <button class="${viewMode === 'studio' ? 'active' : ''}" data-view="studio">Libre (Studio)</button>
          <button class="${viewMode === 'game' ? 'active' : ''}" data-view="game">Juego (Principal)</button>
          <button class="${viewMode === 'perks' ? 'active' : ''}" data-view="perks">Perks (Mejoras)</button>
        </div>
      </div>

      <div class="setting-item">
        <span>Iluminación:</span>
        <button class="ui-action-button" id="toggle-lighting">
          ${lightingMode === 'studio' ? '☀️ Studio' : '🌙 Dark'}
        </button>
      </div>

      ${viewMode === 'studio' ? `
        <div class="setting-item">
          <span>Editar Bartender:</span>
          <button class="ui-action-button ${isEditing ? 'active-debug' : ''}" id="toggle-bartender-edit">
            ${isEditing ? '🕴️ EDITANDO' : '🕴️ OFF'}
          </button>
        </div>

        ${isEditing ? `
          <div class="bartender-controls animate-in">
            <div class="control-row">
              <span>POSICIÓN</span>
              ${['x', 'y', 'z'].map(axis => `
                <div class="axis-group">
                  <div class="axis-label">${axis.toUpperCase()}</div>
                  <button data-move="${axis}" data-amount="-0.02">-</button>
                  <button data-move="${axis}" data-amount="0.02">+</button>
                </div>
              `).join('')}
            </div>
            <div class="control-row">
              <span>ROTACIÓN</span>
              <div class="axis-group full">
                <button data-rotate="-0.05">↺ Girar Izquierda</button>
                <button data-rotate="0.05">Girar Derecha ↻</button>
              </div>
            </div>
          </div>
        ` : ''}
      ` : ''}

      <button class="close-settings" id="close-settings-btn">Cerrar</button>
    `;

    // Events
    this.container.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = (e.currentTarget as HTMLElement).dataset.view as any;
        this.threeView.switchViewMode(view);
      });
    });

    this.container.querySelector('#toggle-lighting')?.addEventListener('click', () => {
      this.threeView.toggleLighting();
    });

    this.container.querySelector('#toggle-bartender-edit')?.addEventListener('click', () => {
      this.threeView.toggleBartenderEdit();
    });

    this.container.querySelector('#close-settings-btn')?.addEventListener('click', () => {
      this.container.style.display = 'none';
    });

    this.attachMoveEvents();
  }

  private attachMoveEvents() {
    this.container.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('mousedown', (e) => {
        const axis = (e.currentTarget as HTMLElement).dataset.move as any;
        const amount = parseFloat((e.currentTarget as HTMLElement).dataset.amount!);
        this.startMoving(axis, amount);
      });
      btn.addEventListener('mouseup', () => this.stopMoving());
      btn.addEventListener('mouseleave', () => this.stopMoving());
    });

    this.container.querySelectorAll('[data-rotate]').forEach(btn => {
      btn.addEventListener('mousedown', (e) => {
        const amount = parseFloat((e.currentTarget as HTMLElement).dataset.amount || (e.currentTarget as HTMLElement).dataset.rotate!);
        this.startRotating(amount);
      });
      btn.addEventListener('mouseup', () => this.stopMoving());
      btn.addEventListener('mouseleave', () => this.stopMoving());
    });
  }

  private startMoving(axis: 'x' | 'y' | 'z', amount: number) {
    this.threeView.moveBartender(axis, amount);
    this.moveInterval = setInterval(() => {
      this.threeView.moveBartender(axis, amount);
    }, 50);
  }

  private startRotating(amount: number) {
    this.threeView.rotateBartender(amount);
    this.moveInterval = setInterval(() => {
      this.threeView.rotateBartender(amount);
    }, 50);
  }

  private stopMoving() {
    if (this.moveInterval) {
      clearInterval(this.moveInterval);
      this.moveInterval = null;
    }
  }
}
