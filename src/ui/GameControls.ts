export class GameControls {
  private container: HTMLElement;
  private onFlip: () => void;
  private btnLabel!: HTMLElement;
  private button!: HTMLButtonElement;

  constructor(parent: HTMLElement, onFlip: () => void) {
    this.onFlip = onFlip;

    this.container = document.createElement('div');
    this.container.className = 'game-controls animate-in';
    this.container.innerHTML = `
      <button class="game-flip-button">
        <div class="glow-effect"></div>
        <span class="icon">🪙</span>
        <span class="btn-label">LANZAR MONEDA</span>
      </button>
    `;

    parent.appendChild(this.container);

    this.button = this.container.querySelector('.game-flip-button')!;
    this.btnLabel = this.container.querySelector('.btn-label')!;

    this.button.addEventListener('click', () => this.onFlip());
  }

  public setFlipping(isFlipping: boolean) {
    this.button.disabled = isFlipping;
    this.btnLabel.textContent = isFlipping ? "GIRANDO..." : "LANZAR MONEDA";
  }

  public setVisible(visible: boolean) {
    this.container.style.display = visible ? 'block' : 'none';
  }
}
