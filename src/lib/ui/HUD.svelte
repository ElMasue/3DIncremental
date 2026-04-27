<script lang="ts">
    import { economy } from "../logic/economy.svelte";
    import { gameState } from "../logic/gameState.svelte";

    interface Props {
        onToggleSettings: () => void;
    }

    let { onToggleSettings }: Props = $props();
</script>

<div class="top-left-group">
    <button
        class="gear-button"
        onclick={onToggleSettings}
        aria-label="Settings"
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            ><path
                d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
            /><circle cx="12" cy="12" r="3" /></svg
        >
    </button>

    <!-- Money & Deadline Group -->
    <div class="money-group">
        <div class="money-counter animate-pop" class:deadline-active={gameState.eventState === 'deadline_active'}>
            <span class="currency">$</span>
            <span class="amount"
                >{economy.money.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}</span
            >
            {#if gameState.eventState === 'deadline_active'}
                <span class="target-separator">/</span>
                <span class="currency target-color">$</span>
                <span class="amount target-color"
                    >{gameState.targetGoal.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}</span
                >
            {/if}
        </div>

        {#if gameState.eventState === 'deadline_active'}
            <div class="deadline-controls animate-pop">
                <div class="timer" class:critical={gameState.deadlineTime < 60}>
                    <span class="timer-icon">⏳</span>
                    {Math.floor(gameState.deadlineTime / 60)}:{(gameState.deadlineTime % 60).toString().padStart(2, '0')}
                </div>
            </div>
        {/if}
    </div>


    <!-- Gems Counter -->
    <div class="gems-counter animate-pop" style="animation-delay: 0.1s">
        <span class="gem-icon">◈</span>
        <span class="amount">{economy.cursedGems}</span>
    </div>

    <!-- Streak Counter -->
    <div class="streak-counter animate-pop" style="animation-delay: 0.2s">
        <span class="streak-label">COMBO</span>
        <span class="amount">{economy.headsStreak}</span>
        <span class="max">/5</span>
    </div>
</div>

<style>
    .top-left-group {
        position: absolute;
        top: 3rem;
        left: 3rem;
        display: flex;
        align-items: center;
        gap: 1.5rem;
        pointer-events: none;
    }

    .gear-button {
        width: 3.5rem;
        height: 3.5rem;
        background: rgba(255, 255, 255, 0.05);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        pointer-events: auto;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    .gear-button:hover {
        transform: rotate(90deg) scale(1.1);
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.3);
    }

    .money-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .money-counter {
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(20px);
        padding: 0.6rem 1.5rem;
        display: flex;
        border-radius: 4px;
        align-items: center;
        gap: 0.8rem;
        pointer-events: auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        border: 1px solid rgba(255, 255, 255, 0.05);
    }


    .money-counter .currency {
        color: #ffd700;
        font-weight: 800;
        font-size: 1.2rem;
    }

    .money-counter .amount {
        color: white;
        font-size: 1.3rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.5px;
    }

    .money-counter:hover {
        transform: translateY(-2px) scale(1.05);
        border-color: #ffd700;
        box-shadow: 0 10px 40px rgba(255, 215, 0, 0.2);
    }

    .money-counter.deadline-active {
        border: 1px solid rgba(255, 0, 0, 0.4);
        animation: pulseRed 2s infinite;
    }

    .target-separator {
        color: rgba(255, 255, 255, 0.5);
        margin: 0 0.2rem 0 0.5rem;
        font-weight: 300;
        font-size: 1.5rem;
    }

    .target-color {
        color: #ff3333 !important;
    }

    @keyframes pulseRed {
        0% { box-shadow: 0 0 0 0 rgba(255, 51, 51, 0.4); }
        70% { box-shadow: 0 0 0 10px rgba(255, 51, 51, 0); }
        100% { box-shadow: 0 0 0 0 rgba(255, 51, 51, 0); }
    }

    .deadline-controls {
        display: flex;
        align-items: center;
        gap: 1rem;
        pointer-events: auto;
    }

    .timer {
        background: rgba(255, 0, 0, 0.2);
        backdrop-filter: blur(10px);
        padding: 0.4rem 1rem;
        border-radius: 4px;
        color: #ff3333;
        font-weight: 800;
        font-family: 'Grenze Gotisch', cursive;
        font-size: 1.2rem;
        border: 1px solid rgba(255, 51, 51, 0.3);
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .timer.critical {
        animation: criticalPulse 0.5s infinite alternate;
        background: rgba(255, 0, 0, 0.4);
    }

    @keyframes criticalPulse {
        from { transform: scale(1); }
        to { transform: scale(1.05); }
    }




    .gems-counter {
        background: rgba(13, 0, 26, 0.7);
        backdrop-filter: blur(20px);
        padding: 0.6rem 1.5rem;
        display: flex;
        border: 1px solid rgba(138, 43, 226, 0.2);
        border-radius: 4px;
        align-items: center;
        gap: 0.8rem;
        pointer-events: auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .gems-counter .gem-icon {
        color: #8a2be2;
        font-weight: 800;
        font-size: 1.2rem;
        text-shadow: 0 0 10px rgba(138, 43, 226, 0.8);
    }

    .gems-counter .amount {
        color: #e0b0ff;
        font-size: 1.3rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.5px;
    }

    .gems-counter:hover {
        transform: translateY(-2px) scale(1.05);
        border-color: #8a2be2;
        box-shadow: 0 10px 40px rgba(138, 43, 226, 0.3);
    }

    .streak-counter {
        background: rgba(40, 20, 0, 0.7);
        backdrop-filter: blur(20px);
        padding: 0.6rem 1.2rem;
        display: flex;
        border: 1px solid rgba(255, 140, 0, 0.2);
        border-radius: 4px;
        align-items: center;
        gap: 0.6rem;
        pointer-events: auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    .streak-counter .streak-label {
        color: #ff8c00;
        font-weight: 900;
        font-size: 0.75rem;
        letter-spacing: 1px;
        text-shadow: 0 0 8px rgba(255, 140, 0, 0.5);
    }

    .streak-counter .amount {
        color: #fff;
        font-size: 1.3rem;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
    }

    .streak-counter .max {
        color: rgba(255, 255, 255, 0.4);
        font-size: 0.9rem;
        font-weight: 600;
        margin-left: -0.2rem;
    }

    .streak-counter:hover {
        transform: translateY(-2px) scale(1.05);
        border-color: #ff8c00;
        box-shadow: 0 10px 40px rgba(255, 140, 0, 0.2);
    }

    .animate-pop {
        animation: pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    }

    @keyframes pop {
        0% {
            opacity: 0;
            transform: scale(0.8);
        }
        100% {
            opacity: 1;
            transform: scale(1);
        }
    }
</style>
