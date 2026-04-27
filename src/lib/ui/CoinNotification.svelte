<script lang="ts">
    interface Props {
        coinResult: string;
    }

    let { coinResult }: Props = $props();
</script>

<div class="coin-notification animate-pop">
    Resultado: <strong>{coinResult}</strong>
</div>

<style>
    .coin-notification {
        position: absolute;
        bottom: 10rem;
        right: 15rem;
        background: linear-gradient(135deg, #ffd700, #ff8800);
        color: black;
        padding: 1rem 1.5rem;
        font-weight: 800;
        font-size: 1.2rem;
        box-shadow: 0 10px 30px rgba(255, 136, 0, 0.3);
        z-index: 1000;
        pointer-events: none;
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
