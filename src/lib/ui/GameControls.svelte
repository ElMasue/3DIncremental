<script lang="ts">
    interface Props {
        isFlipping: boolean;
        onFlip: () => void;
    }

    let { isFlipping, onFlip }: Props = $props();
</script>

<div class="game-controls animate-in">
    <button
        class="game-flip-button"
        onclick={onFlip}
        disabled={isFlipping}
    >
        <div class="glow-effect"></div>
        <span class="icon">🪙</span>
        <span class="btn-label">{isFlipping ? "GIRANDO..." : "LANZAR MONEDA"}</span>
    </button>
</div>

<style>
    .game-controls {
        position: absolute;
        bottom: 3rem;
        left: 3rem;
        pointer-events: auto;
        z-index: 1000;
    }

    .game-flip-button {
        position: relative;
        color: white;
        padding: 1.2rem 2.5rem;
        display: flex;
        align-items: center;
        gap: 1.2rem;
        font-weight: 800;
        letter-spacing: 2px;
        text-transform: uppercase;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        overflow: hidden;
        background: transparent;
        border: none;
        cursor: pointer;
    }

    .game-flip-button::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(20, 0, 0, 0.95);
        border: 2px solid #ff4444;
        border-radius: 4px;
        z-index: -1;
        box-shadow: 0 10px 40px rgba(255, 0, 0, 0.3);
        transition: all 0.4s;
    }

    .game-flip-button:hover:not(:disabled)::before {
        background: #ff4444;
        box-shadow: 0 15px 50px rgba(255, 0, 0, 0.5);
    }

    .game-flip-button .glow-effect {
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.1),
            transparent
        );
        transition: left 0.5s;
    }

    .game-flip-button:hover:not(:disabled) .glow-effect {
        left: 100%;
    }

    .game-flip-button:hover:not(:disabled) {
        transform: scale(1.05) translateY(-5px);
    }

    .game-flip-button .icon {
        font-size: 1.5rem;
    }

    .game-flip-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: scale(0.95);
    }

    .animate-in {
        animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes slideUp {
        0% {
            opacity: 0;
            transform: translateY(10px);
        }
        100% {
            opacity: 1;
            transform: translateY(0);
        }
    }
</style>
