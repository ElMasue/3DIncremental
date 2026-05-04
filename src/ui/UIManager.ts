import { HUD } from './HUD';
import { DialogueBox } from './DialogueBox';
import { GameControls } from './GameControls';
import { ShopSidebar } from './ShopSidebar';
import { ShopPullTab } from './ShopPullTab';
import { MafiaOverlay } from './MafiaOverlay';
import { CoinNotification } from './CoinNotification';
import { SettingsPanel } from './SettingsPanel';
import { App } from '../App';
import { eventBus } from '../core/EventEmitter';

export class UIManager {
  public hud: HUD;
  public dialogueBox: DialogueBox;
  public controls: GameControls;
  public shopSidebar: ShopSidebar;
  public shopPullTab: ShopPullTab;
  public mafiaOverlay: MafiaOverlay;
  public notification: CoinNotification;
  public settings: SettingsPanel;

  private isShopOpen = false;

  constructor(app: App, uiRoot: HTMLElement) {
    // Settings (initialized first so HUD can use it)
    this.settings = new SettingsPanel(uiRoot, app.threeView);

    // HUD
    this.hud = new HUD(uiRoot, app.economy, app.gameState, () => {
      this.settings.toggle();
    });

    // Dialogue
    this.dialogueBox = new DialogueBox(uiRoot, app.dialogue);

    // Controls
    this.controls = new GameControls(uiRoot, () => {
      app.threeView.flipCoin();
    });

    // Shop Sidebar
    this.shopSidebar = new ShopSidebar(uiRoot, app);
    
    // Shop Pull Tab
    this.shopPullTab = new ShopPullTab(uiRoot, () => this.toggleShop());

    // Mafia Overlay
    this.mafiaOverlay = new MafiaOverlay(uiRoot, app.gameState);

    // Notifications
    this.notification = new CoinNotification(uiRoot);

    this.setupSubscriptions(app);
  }

  private setupSubscriptions(app: App) {
    // Hide controls when dialogue is open or event is active
    app.dialogue.isOpen.subscribe(open => {
      this.controls.setVisible(!open && app.gameState.eventState.value !== 'playing_event');
    });

    app.gameState.eventState.subscribe(state => {
      const isEvent = state === 'playing_event';
      this.controls.setVisible(!isEvent && !app.dialogue.isOpen.value);
      this.shopPullTab.setVisible(!isEvent);
      if (isEvent) {
        this.closeShop();
      }
    });

    // Auto-open shop on perks phase
    app.gameState.isPerksCameraActive.subscribe(active => {
        if (active) {
            this.openShop();
        } else {
            this.closeShop();
        }
    });

    eventBus.on('FLIP_ANIMATION_COMPLETE', (result) => {
        this.showCoinResult(result as string);
        this.controls.setFlipping(false);
    });

    eventBus.on('FLIP_START', () => {
        this.controls.setFlipping(true);
    });
  }

  public showCoinResult(result: string) {
    this.notification.show(result);
  }

  public toggleShop() {
    if (this.isShopOpen) {
      this.closeShop();
    } else {
      this.openShop();
    }
  }

  public openShop() {
    this.isShopOpen = true;
    this.shopSidebar.setOpen(true);
    this.shopPullTab.setOpen(true);
  }

  public closeShop() {
    this.isShopOpen = false;
    this.shopSidebar.setOpen(false);
    this.shopPullTab.setOpen(false);
  }
}
