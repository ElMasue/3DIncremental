export class ShopPullTab {
  private container: HTMLButtonElement;
  private onToggle: () => void;
  private isOpen = false;

  constructor(parent: HTMLElement, onToggle: () => void) {
    this.onToggle = onToggle;

    this.container = document.createElement('button');
    this.container.className = 'shop-pull-tab animate-pull-tab';
    this.container.innerHTML = `
      <div class="tab-chevron">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </div>
      <span class="tab-label">TIENDA</span>
    `;

    parent.appendChild(this.container);

    this.container.addEventListener('click', () => this.onToggle());
  }

  public setOpen(open: boolean) {
    this.isOpen = open;
    if (open) {
      this.container.classList.add('open');
      this.container.innerHTML = `
        <div class="tab-chevron">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>
        <span class="tab-label">CERRAR</span>
      `;
    } else {
      this.container.classList.remove('open');
      this.container.innerHTML = `
        <div class="tab-chevron">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </div>
        <span class="tab-label">TIENDA</span>
      `;
    }
  }

  public setVisible(visible: boolean) {
    this.container.style.display = visible ? 'flex' : 'none';
  }
}
