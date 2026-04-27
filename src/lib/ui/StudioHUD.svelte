<script lang="ts">
    interface Props {
        bartenderAction: "idle" | "cleaning" | "watching" | "levitating";
        isFlipping: boolean;
        status: string;
        modelsLoaded: number;
        errorsCount: number;
        onToggleBartender: () => void;
        onFlip: () => void;
    }

    let { 
        bartenderAction, 
        isFlipping, 
        status, 
        modelsLoaded, 
        errorsCount, 
        onToggleBartender, 
        onFlip 
    }: Props = $props();
</script>

<div class="studio-controls animate-in">
    <div class="button-card">
        <button class="ui-button" onclick={onToggleBartender}>
            <span class="icon">
                {#if bartenderAction === "idle"}🧍{:else if bartenderAction === "cleaning"}🧽{:else if bartenderAction === "watching"}👁️{:else}✨{/if}
            </span>
            {#if bartenderAction === "idle"}Idle{:else if bartenderAction === "cleaning"}Limpiando...{:else if bartenderAction === "watching"}Observando...{:else}Levitando...{/if}
        </button>

        <button
            class="ui-button flip-button"
            onclick={onFlip}
            disabled={isFlipping}
        >
            <span class="icon">🪙</span>
            {isFlipping ? "Girando..." : "Lanzar Moneda"}
        </button>
    </div>
</div>

<div class="status-badge">
    <div class="dot" class:error={errorsCount > 0}></div>
    {status} | {modelsLoaded} Objetos
</div>

<style>
    .studio-controls {
        position: absolute;
        top: 3rem;
        right: 8rem;
        pointer-events: auto;
    }

    .button-card {
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(10px);
        padding: 0.8rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        display: flex;
        gap: 1rem;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .ui-button {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        padding: 0.7rem 1.2rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        font-size: 0.9rem;
        font-weight: 600;
        transition: all 0.3s ease;
    }

    .ui-button:hover:not(:disabled) {
        background: rgba(0, 119, 255, 0.2);
        border-color: #0077ff;
        transform: translateY(-2px);
    }

    .ui-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .status-badge {
        position: absolute;
        bottom: 3rem;
        left: 3rem;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(8px);
        padding: 0.5rem 1rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
        font-size: 0.8rem;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        letter-spacing: 0.5px;
    }

    .dot {
        width: 6px;
        height: 6px;
        background: #00ff88;
        border-radius: 50%;
        box-shadow: 0 0 10px #00ff88;
        animation: pulse 2s infinite;
    }

    .dot.error {
        background: #ff4444;
        box-shadow: 0 0 10px #ff4444;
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

    @keyframes pulse {
        0%,
        100% {
            opacity: 1;
        }
        50% {
            opacity: 0.4;
        }
    }
</style>
