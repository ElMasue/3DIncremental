import { EconomyManager } from './core/Economy';
import { UpgradeManager } from './core/Upgrades';
import { GameState } from './core/GameState';
import { PermanentPassiveManager } from './core/PermanentPassives';
import { SupplyManager } from './core/Passives';
import { DialogueManager } from './core/Dialogue';
import { GameActions } from './core/Actions';
import { gameLoop } from './core/GameLoop';
import { ThreeView } from './view/ThreeView';
import { UIManager } from './ui/UIManager';
import { CheatManager } from './core/Cheats';
import './ui.css';

export class App {
  public readonly economy: EconomyManager;
  public readonly upgrades: UpgradeManager;
  public readonly gameState: GameState;
  public readonly permanentPassives: PermanentPassiveManager;
  public readonly passives: SupplyManager;
  public readonly dialogue: DialogueManager;
  public readonly actions: GameActions;
  public readonly threeView: ThreeView;
  public readonly cheats: CheatManager;
  public ui!: UIManager;

  constructor() {
    this.economy = new EconomyManager();
    this.upgrades = new UpgradeManager();
    this.gameState = new GameState(this.economy);
    this.permanentPassives = new PermanentPassiveManager();
    this.passives = new SupplyManager();
    this.dialogue = new DialogueManager();
    
    this.actions = new GameActions(
      this.economy,
      this.upgrades,
      this.gameState,
      this.permanentPassives,
      this.passives
    );

    this.threeView = new ThreeView(
      this.gameState,
      this.dialogue,
      this.upgrades,
      this.actions
    );
    
    this.cheats = new CheatManager(this);
    (window as any).game = this.cheats;

    this.init();
  }

  private init() {
    // Register updatables in loop
    gameLoop.register(this.economy);
    gameLoop.register(this.gameState);
    gameLoop.register(this.passives);
    gameLoop.register(this.threeView);

    // Start loop
    gameLoop.start();

    console.log('[APP] Game initialized and loop started.');
  }

  public initThree(canvas: HTMLCanvasElement) {
    this.threeView.init(canvas);
  }

  public initUI(uiRoot: HTMLElement) {
    this.ui = new UIManager(this, uiRoot);
  }
}

export const app = new App();
