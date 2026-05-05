import { GameState } from '../core/GameState';

export class MafiaOverlay {
  private container: HTMLElement;
  private gameState: GameState;

  private speakerName!: HTMLElement;
  private textContent!: HTMLElement;
  private hint!: HTMLElement;

  private introLines = [
    "Has hecho bastante ruido últimamente...",
    "No sabemos quién eres, y no nos importa. Pero nos debes algo.",
    "Ese dinero que tanto te ha costado conseguir... es nuestro ahora.",
    "Tienes 5 minutos para conseguir el doble de lo que tenías.",
    "Si no lo logras, tú y tu pequeña racha de suerte desapareceréis."
  ];

  private victoryLines = [
    "Vaya, parece que has conseguido el dinero...",
    "No esperábamos que fueras tan eficiente.",
    "Pero no te relajes. Esto solo acaba de empezar.",
    "La próxima vez, necesitaremos el doble de lo máximo que hayas acumulado.",
    "Disfruta de tu descanso... mientras dure."
  ];

  private currentLines: string[] = [];
  private currentLineIndex = 0;
  private displayedText = '';
  private isTyping = false;
  private typeIndex = 0;
  private typingSpeed = 50;
  private typingInterval: any = null;
  private hasStarted = false;

  constructor(parent: HTMLElement, gameState: GameState) {
    this.gameState = gameState;

    this.container = document.createElement('div');
    this.container.className = 'mafia-overlay';
    this.container.style.display = 'none';
    this.container.innerHTML = `
      <div class="mafia-dialogue-box">
        <div class="speaker-name">???</div>
        <div class="mafia-text-content"></div>
        <div class="continue-hint" style="display: none;">Haz clic para continuar...</div>
      </div>
    `;

    parent.appendChild(this.container);

    this.speakerName = this.container.querySelector('.speaker-name')!;
    this.textContent = this.container.querySelector('.mafia-text-content')!;
    this.hint = this.container.querySelector('.continue-hint')!;

    this.container.addEventListener('click', () => this.skipTyping());
    
    this.setupSubscriptions();
  }

  private setupSubscriptions() {
    this.gameState.eventState.subscribe(state => {
      if (state === 'playing_event') {
        this.show();
      } else {
        this.hide();
      }
    });
  }

  private show() {
    this.container.style.display = 'flex';
    this.currentLines = this.gameState.mafiaMode.value === 'intro' ? this.introLines : this.victoryLines;
    this.currentLineIndex = 0;
    this.displayedText = '';
    this.hasStarted = false;
    this.textContent.textContent = '';
    this.hint.style.display = 'none';

    setTimeout(() => {
      this.hasStarted = true;
      this.startTyping(this.currentLines[0]);
    }, 1000);
  }

  private hide() {
    this.container.style.display = 'none';
    if (this.typingInterval) clearInterval(this.typingInterval);
  }

  private startTyping(text: string) {
    if (this.typingInterval) clearInterval(this.typingInterval);
    this.displayedText = '';
    this.isTyping = true;
    this.typeIndex = 0;
    this.hint.style.display = 'none';
    
    this.typingInterval = setInterval(() => {
      if (this.typeIndex < text.length) {
        this.displayedText += text[this.typeIndex];
        this.textContent.innerHTML = `${this.displayedText}<span class="cursor">_</span>`;
        this.typeIndex++;
      } else {
        this.finishTyping();
      }
    }, this.typingSpeed);
  }

  private finishTyping() {
    this.isTyping = false;
    if (this.typingInterval) clearInterval(this.typingInterval);
    this.typingInterval = null;
    this.textContent.textContent = this.currentLines[this.currentLineIndex];
    this.hint.style.display = 'block';
  }

  private skipTyping() {
    if (!this.hasStarted) return;
    if (this.isTyping) {
      this.finishTyping();
    } else {
      this.nextLine();
    }
  }

  private nextLine() {
    if (this.currentLineIndex < this.currentLines.length - 1) {
      this.currentLineIndex++;
      this.startTyping(this.currentLines[this.currentLineIndex]);
    } else {
      this.hasStarted = false;
      this.textContent.style.opacity = '0';
      setTimeout(() => {
        this.gameState.enterPerksPhase();
      }, 1000);
    }
  }
}
