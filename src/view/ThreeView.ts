import * as THREE from 'three';
import { SceneManager } from '../three/SceneManager';
import { GameState } from '../core/GameState';
import { DialogueManager } from '../core/Dialogue';
import { UpgradeManager } from '../core/Upgrades';
import { GameActions } from '../core/Actions';
import { eventBus } from '../core/EventEmitter';
import { Store } from '../core/Store';

export class ThreeView {
    private sceneManager: SceneManager | null = null;
    private canvas: HTMLCanvasElement | null = null;
    
    private gameState: GameState;
    private dialogue: DialogueManager;
    private upgrades: UpgradeManager;
    private actions: GameActions;

    private isIntroPlayed = false;
    public readonly viewMode = new Store<'studio' | 'game' | 'perks'>('studio');
    public readonly lightingMode = new Store<'studio' | 'dark'>('studio');
    public readonly isBartenderEditing = new Store<boolean>(false);
    private bartenderAction: 'idle' | 'cleaning' | 'watching' | 'levitating' = 'idle';

    private cameraViews = {
        studio: { mode: 'studio' as const },
        game: {
            mode: 'game' as const,
            pos: new THREE.Vector3(1.59, 0.79, -0.62),
            target: new THREE.Vector3(25.28, -0.0, -8.47),
        },
        perks: {
            mode: 'game' as const,
            pos: new THREE.Vector3(3.92, 0.92, -0.05),
            target: new THREE.Vector3(5.6, 0.0, -24.95),
        },
    };

    constructor(
        gameState: GameState,
        dialogue: DialogueManager,
        upgrades: UpgradeManager,
        actions: GameActions
    ) {
        this.gameState = gameState;
        this.dialogue = dialogue;
        this.upgrades = upgrades;
        this.actions = actions;

        this.setupEventListeners();
    }

    public async init(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.sceneManager = new SceneManager(canvas);

        // Initial setup
        this.sceneManager.setLightingMode(this.lightingMode.value);

        try {
            await this.loadInitialModels();
            console.log('Three.js Models Loaded');
        } catch (error) {
            console.error('Failed to load initial models:', error);
        }

        window.addEventListener('resize', () => this.sceneManager?.onResize());
        canvas.addEventListener('mousedown', (e) => this.handleCanvasClick(e));
        
        // Start bartender idle cycle
        this.startBartenderCycle();
    }

    private async loadInitialModels() {
        if (!this.sceneManager) return;

        const modelFiles = [
            {
                path: 'ProgrammaticBartender',
                pos: new THREE.Vector3(3.1, 0.18, -1.2),
                size: 1.4,
            },
            {
                path: '/assets/bar/source/Bar.fbx',
                pos: new THREE.Vector3(3, 0, 0),
                size: 4,
            },
        ];

        for (const file of modelFiles) {
            await this.sceneManager.loadModel(file.path, file.pos, file.size);
        }
    }

    private setupEventListeners() {
        // Subscribe to camera changes in GameState
        this.gameState.isPerksCameraActive.subscribe(active => {
            if (active) {
                this.switchViewMode('perks');
            } else if (this.viewMode.value === 'perks') {
                this.switchViewMode('game');
            }
        });
    }

    public switchViewMode(view: 'studio' | 'game' | 'perks') {
        this.viewMode.value = view;
        if (!this.sceneManager) return;
        
        const config = this.cameraViews[view];

        this.sceneManager.setAppMode(
            config.mode === 'studio' ? 'studio' : 'game',
            'pos' in config ? config.pos : undefined,
            'target' in config ? config.target : undefined
        );

        if (view === 'perks') {
            this.sceneManager.setBartenderOverridePosition(new THREE.Vector3(3.96, -0.3, -1.26));
        } else {
            this.sceneManager.setBartenderOverridePosition(null);
        }

        if (view === 'game' && !this.isIntroPlayed) {
            this.isIntroPlayed = true;
            setTimeout(() => {
                this.dialogue.startDialogue('intro');
                this.gameState.startGame();
            }, 1000);
        } else if (view === 'game') {
            this.gameState.startGame();
        }
    }

    public toggleLighting() {
        if (!this.sceneManager) return;
        const newMode = this.lightingMode.value === 'studio' ? 'dark' : 'studio';
        this.lightingMode.value = newMode;
        this.sceneManager.setLightingMode(newMode);
    }

    public toggleBartenderEdit() {
        const newState = !this.isBartenderEditing.value;
        this.isBartenderEditing.value = newState;
        this.sceneManager?.setBartenderEditing(newState);
    }

    public moveBartender(axis: 'x' | 'y' | 'z', amount: number) {
        this.sceneManager?.moveBartender(axis, amount);
    }

    public rotateBartender(amount: number) {
        this.sceneManager?.rotateBartender(amount);
    }

    private handleCanvasClick(event: MouseEvent) {
        if (!this.sceneManager || this.dialogue.isOpen.value || this.gameState.eventState.value === 'playing_event') return;

        this.sceneManager.onPointerDown(event.clientX, event.clientY, (target) => {
            if (target === 'bartender') {
                if (this.gameState.eventState.value === 'deadline_active') {
                    const time = this.gameState.deadlineTime.value;
                    const mins = Math.floor(time / 60);
                    const secs = time % 60;
                    this.dialogue.say(`Te quedan ${mins} minutos y ${secs} segundos. Date prisa.`);
                } else {
                    this.dialogue.startDialogue('click_generic');
                }
            }
        });
    }

    public flipCoin() {
        if (!this.sceneManager || this.gameState.eventState.value === 'playing_event' || this.gameState.isPerksCameraActive.value) return;

        eventBus.emit('FLIP_START');
        const prob = this.upgrades.getHeadsProbability({
            supplyBoost: 0, // This should be calculated from passives
            permanentBoost: 0 // This should be calculated from permanent passives
        });
        const speed = this.upgrades.getFlipSpeedMultiplier({
            supplyMultiplier: 1,
            permanentMultiplier: 1,
            corazonLatiente: false
        });

        const result = Math.random() < prob ? 'heads' : 'tails';
        this.sceneManager.playFlipAnimation(result, speed);

        const animationDuration = 1200 / speed;
        setTimeout(() => {
            this.actions.handleFlipResult(result);
            eventBus.emit('FLIP_ANIMATION_COMPLETE', result);
        }, animationDuration);
    }

    private startBartenderCycle() {
        setInterval(() => {
            if (this.bartenderAction === 'idle') {
                this.bartenderAction = 'cleaning';
            } else if (this.bartenderAction === 'cleaning') {
                this.bartenderAction = 'idle';
            } else {
                return; 
            }

            this.sceneManager?.setBartenderMode(this.bartenderAction);
        }, 30000);
    }

    public update(delta: number) {
        this.sceneManager?.update(delta);
    }
}
