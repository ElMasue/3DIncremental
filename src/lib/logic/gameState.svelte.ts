import { economy } from './economy.svelte';
import { upgrades } from './upgrades.svelte';
import { passives } from './passives.svelte';
import { permanentPassives } from './permanentPassives.svelte';
import { dialogue } from './dialogue.svelte';

export type GameEventState = 'idle' | 'playing_event' | 'deadline_active';

export class GameState {
    eventState = $state<GameEventState>('idle');
    timeUntilEvent = $state(30); // 30 seconds wait
    deadlineTime = $state(5 * 60); // 5 minutes deadline timer
    targetGoal = $state(0);
    cursedShopUnlocked = $state(false);
    isPerksCameraActive = $state(false);
    
    private eventTimer: number | null = null;
    private deadlineTimer: number | null = null;

    startGame() {
        // Only start if we are strictly idle (not already started)
        if (this.eventState !== 'idle') return;
        this.startEventTimer();
    }

    private startEventTimer() {
        if (this.eventTimer) clearInterval(this.eventTimer);
        this.timeUntilEvent = 30; // 30 seconds
        
        this.eventTimer = window.setInterval(() => {
            this.timeUntilEvent--;
            if (this.timeUntilEvent <= 0) {
                this.triggerMafiaEvent();
            }
        }, 1000);
    }

    triggerMafiaEvent() {
        if (this.eventTimer) clearInterval(this.eventTimer);
        this.eventState = 'playing_event';
    }

    enterPerksPhase() {
        this.eventState = 'idle'; // Hide dialogue
        this.isPerksCameraActive = true;
        this.cursedShopUnlocked = true;
    }

    exitPerksPhase() {
        this.isPerksCameraActive = false;
        this.startDeadline();
    }

    startDeadline() {
        this.eventState = 'deadline_active';
        
        const maxMoney = economy.maxMoneyReached;
        // The minimum target is 10$, otherwise double the max money reached
        this.targetGoal = Math.max(10, maxMoney * 2);
        
        economy.money = 0.0; // They take it all
        
        if (this.deadlineTimer) clearInterval(this.deadlineTimer);
        this.deadlineTime = 5* 60; // 5 minutes
        
        this.deadlineTimer = window.setInterval(() => {
            this.deadlineTime--;
            
            if (this.deadlineTime <= 0) {
                if (economy.money >= this.targetGoal) {
                    this.winDeadline();
                } else {
                    this.failDeadline();
                }
            }
        }, 1000);
    }




    winDeadline() {
        if (this.deadlineTimer) clearInterval(this.deadlineTimer);
        
        // The mafia takes their cut
        economy.money = Math.max(0, economy.money - this.targetGoal);

        this.eventState = 'idle';
        this.targetGoal = 0;
        
        // No wait, they ask for more immediately
        this.triggerMafiaEvent();
    }


    failDeadline() {
        if (this.deadlineTimer) clearInterval(this.deadlineTimer);
        this.fullGameReset();
    }

    fullGameReset() {
        // Reset everything
        this.eventState = 'idle';
        this.targetGoal = 0;
        this.cursedShopUnlocked = false;
        this.isPerksCameraActive = false;
        
        if (this.eventTimer) clearInterval(this.eventTimer);
        if (this.deadlineTimer) clearInterval(this.deadlineTimer);

        economy.reset();
        upgrades.reset();
        passives.reset();
        permanentPassives.reset();

        // Start again
        this.startEventTimer();
    }
}

export const gameState = new GameState();
if (typeof window !== 'undefined') (window as any).gameState = gameState;
