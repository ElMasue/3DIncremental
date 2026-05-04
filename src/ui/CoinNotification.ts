export class CoinNotification {
  private parent: HTMLElement;

  constructor(parent: HTMLElement) {
    this.parent = parent;
  }

  public show(result: string) {
    const el = document.createElement('div');
    el.className = 'coin-notification animate-pop';
    el.innerHTML = `Resultado: <strong>${result.toUpperCase()}</strong>`;
    this.parent.appendChild(el);

    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'scale(0.8)';
      el.style.transition = 'all 0.4s ease';
      setTimeout(() => el.remove(), 400);
    }, 2000);
  }
}
