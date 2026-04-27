<script lang="ts">
    interface Props {
        isShopOpen: boolean;
        onToggleShop: () => void;
    }

    let { isShopOpen, onToggleShop }: Props = $props();
</script>

<button
    class="shop-pull-tab animate-pull-tab"
    class:open={isShopOpen}
    onclick={onToggleShop}
    aria-label={isShopOpen ? "Cerrar Tienda" : "Abrir Tienda"}
>
    <div class="tab-chevron">
        {#if isShopOpen}
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
                ><polyline points="9 18 15 12 9 6"></polyline></svg
            >
        {:else}
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
                ><polyline points="15 18 9 12 15 6"></polyline></svg
            >
        {/if}
    </div>
    <span class="tab-label">{isShopOpen ? "CERRAR" : "TIENDA"}</span>
</button>

<style>
    .shop-pull-tab {
        position: absolute;
        top: 50%;
        right: 0;
        transform: translateY(-50%);
        color: #ff4444;
        padding: 2.5rem 0.8rem;
        cursor: pointer;
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.2rem;
        transition:
            right 0.5s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.4s;
        z-index: 2500;
        width: 3.5rem;
        background: none;
        border: none;
        outline: none;
    }

    .shop-pull-tab::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(20, 0, 0, 0.98);
        border: 2px solid #ff4444;
        border-right: none;
        border-radius: 4px 0 0 4px;
        z-index: -1;
        box-shadow: -10px 0 30px rgba(0, 0, 0, 0.6);
        transition: background 0.3s;
    }

    .shop-pull-tab:hover::before {
        background: #ff4444;
    }

    .shop-pull-tab:hover {
        color: white;
    }

    .shop-pull-tab.open {
        right: 29.95rem; /* Adjusted to match shop-sidebar width */
        box-shadow: -15px 0 40px rgba(255, 0, 0, 0.2);
    }

    .tab-chevron {
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.3s ease;
    }

    .shop-pull-tab .tab-label {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        font-weight: 900;
        letter-spacing: 4px;
        font-size: 0.85rem;
        text-transform: uppercase;
        white-space: nowrap;
        font-weight: 800;
    }

    .shop-pull-tab:hover {
        box-shadow: -15px 0 40px rgba(255, 68, 68, 0.5);
    }

    .animate-pull-tab {
        animation: pullTabPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    }

    @keyframes pullTabPop {
        0% {
            opacity: 0;
            transform: translateY(-50%) scale(0.8);
        }
        100% {
            opacity: 1;
            transform: translateY(-50%) scale(1);
        }
    }
</style>
