import { DialogueManager, DialogueOption } from '../core/Dialogue';

export class DialogueBox {
  private container: HTMLElement;
  private dialogue: DialogueManager;
  
  private textElement!: HTMLElement;
  private optionsElement!: HTMLElement;
  
  private displayedText = '';
  private isTyping = false;
  private typeIndex = 0;
  private typingSpeed = 30;
  private typingInterval: any = null;

  constructor(parent: HTMLElement, dialogue: DialogueManager) {
    this.dialogue = dialogue;

    this.container = document.createElement('div');
    this.container.className = 'dialogue-container';
    this.container.style.display = 'none';
    this.container.innerHTML = `
      <div class="dialogue-box" role="button" tabindex="0" aria-label="Saltar texto de diálogo">
        <div class="bartender-name">Bartender</div>
        <div class="text-content"></div>
        <div class="options-container"></div>
      </div>
    `;

    parent.appendChild(this.container);

    this.textElement = this.container.querySelector('.text-content')!;
    this.optionsElement = this.container.querySelector('.options-container')!;

    const box = this.container.querySelector('.dialogue-box')!;
    box.addEventListener('click', () => this.skipTyping());
    box.addEventListener('keydown', (e: any) => {
      if (e.key === 'Enter' || e.key === ' ') this.skipTyping();
    });

    this.setupSubscriptions();
  }

  private setupSubscriptions() {
    this.dialogue.isOpen.subscribe(open => {
      this.container.style.display = open ? 'flex' : 'none';
    });

    this.dialogue.currentNode.subscribe(node => {
      if (node) {
        this.startTyping(node.text);
      } else {
        this.displayedText = '';
        this.textElement.textContent = '';
        this.optionsElement.innerHTML = '';
      }
    });
  }

  private startTyping(text: string) {
    if (this.typingInterval) clearInterval(this.typingInterval);
    this.displayedText = '';
    this.isTyping = true;
    this.typeIndex = 0;
    this.optionsElement.innerHTML = '';
    
    this.typingInterval = setInterval(() => {
      if (this.typeIndex < text.length) {
        this.displayedText += text[this.typeIndex];
        this.textElement.innerHTML = `${this.displayedText}<span class="cursor">_</span>`;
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
    
    const node = this.dialogue.currentNode.value;
    if (node) {
      this.textElement.textContent = node.text;
      this.renderOptions(node.options);
    }
  }

  private skipTyping() {
    if (this.isTyping) {
      this.finishTyping();
    }
  }

  private renderOptions(options: DialogueOption[]) {
    this.optionsElement.innerHTML = '';
    options.forEach((option, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-button';
      btn.style.animationDelay = `${i * 0.1}s`;
      btn.innerHTML = `<span class="bullet">◈</span> ${option.text}`;
      btn.onclick = () => this.dialogue.selectOption(option);
      this.optionsElement.appendChild(btn);
    });
  }
}
