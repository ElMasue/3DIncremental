import { Store } from './Store';
import { eventBus } from './EventEmitter';

export interface DialogueOption {
  text: string;
  nextNodeId?: string;
  action?: () => void;
}

export interface DialogueNode {
  id: string;
  text: string;
  options: DialogueOption[];
}

export class DialogueManager {
  public readonly isOpen = new Store<boolean>(false);
  public readonly currentNode = new Store<DialogueNode | null>(null);

  private nodes: Record<string, DialogueNode> = {
    intro: {
      id: 'intro',
      text: "Vaya, una cara nueva. No te había visto por aquí antes. ¿Vienes a probar suerte con la moneda?",
      options: [
        { text: "Algo así. ¿Cómo funciona?", nextNodeId: 'intro_rules' },
        { text: "Solo busco una bebida.", nextNodeId: 'intro_drink' }
      ]
    },
    intro_rules: {
      id: 'intro_rules',
      text: "Fácil, cara ganas, cruz pierdes, si encadenas rachas conseguirás más dinero y Gemas Malditas. Con ellas puedes comprar... suministros especiales.",
      options: [
        { text: "Interesante, ¿Y tú quién eres?", nextNodeId: 'who_are_you' },
        { text: "Entiendo, vamos a jugar.", nextNodeId: 'close' }
      ]
    },
    intro_drink: {
      id: 'intro_drink',
      text: "¿Seguro?, ese sito dice otra cosa, todo el mundo que se sienta ahi necesita dinero urgente.",
      options: [
        { text: "Es posible", nextNodeId: 'intro_drink_possible' },
        { text: "Tengo muchos problemas, pero el dinero no es uno tranquilo", nextNodeId: 'close' }
      ]
    },
    intro_drink_possible: {
      id: 'intro_drink_possible',
      text: "No te voy a preguntar para que lo necesitas, si quieres algo de beber me avisas.",
      options: [
        { text: "Vale, gracias", nextNodeId: 'close' },
        { text: "   ¿Cómo funciona?", nextNodeId: 'intro_rules' }
      ]
    },
    who_are_you: {
      id: 'who_are_you',
      text: "Soy solo el Bartender, un mandado más en este local.",
      options: [
        { text: "Encantado, Bartender.", nextNodeId: 'close' }
      ]
    },
    click_generic: {
      id: 'click_generic',
      text: "¿Necesitas algo o solo vienes a distraer al personal?",
      options: [
        { text: "Solo pasaba a saludar.", nextNodeId: 'close' },
        { text: "¿Algún consejo?", nextNodeId: 'advice' }
      ]
    },
    advice: {
      id: 'advice',
      text: "No te obsesiones con el dinero. Las gemas son las que realmente cambian las reglas del juego aquí.",
      options: [
        { text: "Gracias.", nextNodeId: 'close' }
      ]
    },
    shop_welcome: {
      id: 'shop_welcome',
      text: "¿Qué necesitas? ¿Una copa, un trago, o algo para pasar el rato?",
      options: []
    }
  };

  say(text: string, options: DialogueOption[] = []) {
    this.currentNode.value = {
      id: 'dynamic_' + Date.now(),
      text,
      options
    };
    this.isOpen.value = true;
    eventBus.emit('DIALOGUE_STARTED', 'dynamic');
  }

  startDialogue(id: string) {
    const node = this.nodes[id];
    if (node) {
      this.currentNode.value = node;
      this.isOpen.value = true;
      eventBus.emit('DIALOGUE_STARTED', id);
    }
  }

  selectOption(option: DialogueOption) {
    if (option.action) {
      option.action();
    }

    if (option.nextNodeId === 'close' || !option.nextNodeId) {
      this.close();
    } else {
      const nextNode = this.nodes[option.nextNodeId];
      if (nextNode) {
        this.currentNode.value = nextNode;
      } else {
        this.close();
      }
    }
  }

  close() {
    this.isOpen.value = false;
    this.currentNode.value = null;
    eventBus.emit('DIALOGUE_ENDED');
  }
}
