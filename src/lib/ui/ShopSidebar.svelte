<script lang="ts">
    import { economy } from "../logic/economy.svelte";
    import { upgrades } from "../logic/upgrades.svelte";
    import { passives } from "../logic/passives.svelte";
    import { dialogue } from "../logic/dialogue.svelte";
    import { permanentPassives } from "../logic/permanentPassives.svelte";
    import { gameState } from "../logic/gameState.svelte";

    interface Props {
        shopTab: "upgrades" | "passive" | "cursed";
        onSwitchTab: (tab: "upgrades" | "passive" | "cursed") => void;
    }

    let { shopTab, onSwitchTab }: Props = $props();

    $effect(() => {
        if (shopTab === "passive") {
            dialogue.startDialogue("shop_welcome");
        } else {
            // Close dialogue if we switch to upgrades or others
            dialogue.close();
        }
    });

    function handleSupplyPurchase(item: any) {
        if (passives.activateSupply(item.id)) {
            dialogue.say(`Un ${item.name}, marchando...`);
        }
    }
</script>

<div class="shop-sidebar animate-slide-right">
    <div class="shop-header">
        <h2>Mercado Oscuro</h2>
        <div class="shop-tabs">
            <button
                class:active={shopTab === "upgrades"}
                onclick={() => onSwitchTab("upgrades")}
                >Mejoras</button
            >
            <button
                class:active={shopTab === "passive"}
                onclick={() => onSwitchTab("passive")}
                >Suministros</button
            >
            {#if gameState.cursedShopUnlocked}
                <button
                    class:active={shopTab === "cursed"}
                    onclick={() => onSwitchTab("cursed")}
                    >Objetos</button
                >
            {/if}
        </div>
    </div>

    <div class="shop-content">
        {#if shopTab === "upgrades"}
            <div class="shop-list">
                <div class="shop-item">
                    <div class="item-info">
                        <h3>Más Dinero</h3>
                        <p>Nivel {upgrades.incomeLevel}</p>
                    </div>
                    <button
                        class="buy-button"
                        onclick={() =>
                            upgrades.buyUpgrade("income")}
                        disabled={upgrades.isMaxed("income") || economy.money <
                            upgrades.getCost("income")}
                    >
                        {upgrades.isMaxed("income") ? "MAX" : `$${upgrades.getCost("income")}`}
                    </button>
                </div>
                <div class="shop-item">
                    <div class="item-info">
                        <h3>Velocidad</h3>
                        <p>Nivel {upgrades.speedLevel}</p>
                    </div>
                    <button
                        class="buy-button"
                        onclick={() =>
                            upgrades.buyUpgrade("speed")}
                        disabled={upgrades.isMaxed("speed") || economy.money <
                            upgrades.getCost("speed")}
                    >
                        {upgrades.isMaxed("speed") ? "MAX" : `$${upgrades.getCost("speed")}`}
                    </button>
                </div>
                <div class="shop-item">
                    <div class="item-info">
                        <h3>Probabilidad</h3>
                        <p>Nivel {upgrades.probLevel}</p>
                    </div>
                    <button
                        class="buy-button"
                        onclick={() =>
                            upgrades.buyUpgrade("prob")}
                        disabled={upgrades.isMaxed("prob") || economy.money <
                            upgrades.getCost("prob")}
                    >
                        {upgrades.isMaxed("prob") ? "MAX" : `$${upgrades.getCost("prob")}`}
                    </button>
                </div>
            </div>
        {:else if shopTab === "passive"}
            <div class="shop-list">
                {#each passives.items as item}
                    <div class="shop-item" class:item-active={passives.getRemainingTime(item.id) > 0}>
                        <div class="item-info">
                            <h3>{item.name}</h3>
                            <p>{item.description}</p>
                            {#if passives.getRemainingTime(item.id) > 0}
                                <span class="timer">Activo: {passives.getRemainingTime(item.id)}s</span>
                            {/if}
                        </div>
                        <button
                            class="buy-button gem-button"
                            onclick={() => handleSupplyPurchase(item)}
                            disabled={economy.cursedGems < item.gemCost}
                        >
                            <span class="gem-icon">◈</span> {item.gemCost}
                        </button>
                    </div>
                {/each}
            </div>
        {:else if shopTab === "cursed"}
            <div class="shop-list">
                {#each permanentPassives.items as item}
                    <div class="shop-item" class:item-active={permanentPassives.isOwned(item.id)}>
                        <div class="item-info">
                            <h3>{item.name}</h3>
                            <p>{item.description}</p>
                            {#if permanentPassives.isOwned(item.id)}
                                <span class="owned-tag">Poseído</span>
                            {/if}
                        </div>
                        <button
                            class="buy-button cursed-button"
                            onclick={() => permanentPassives.buyItem(item.id)}
                            disabled={permanentPassives.isOwned(item.id) || economy.cursedGems < item.gemCost}
                        >
                            <span class="gem-icon">◈</span> {item.gemCost}
                        </button>
                    </div>
                {/each}

                <div class="synergy-section">
                    <h4>Sinergias Activas</h4>
                    {#each permanentPassives.synergies as synergy}
                        <div class="synergy-item" class:active={permanentPassives.isSynergyActive(synergy.id)}>
                            <strong>{synergy.name}</strong>
                            <p>{synergy.description}</p>
                        </div>
                    {/each}
                </div>
            </div>
        {/if}
    </div>

    {#if gameState.isPerksCameraActive}
        <div class="footer-actions">
            <button class="continue-button" onclick={() => gameState.exitPerksPhase()}>
                Cerrar y Continuar
            </button>
        </div>
    {/if}
</div>

<style>
    .shop-sidebar {
        position: absolute;
        top: 0;
        right: 0;
        width: 24rem;
        height: 100vh;
        padding: 3rem;
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        gap: 2rem;
        z-index: 1000;
        background: none !important;
        border: none !important;
        box-shadow: none !important;
    }

    .shop-sidebar::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(10, 0, 0, 0.95);
        border-left: 1px solid rgba(255, 0, 0, 0.3);
        z-index: -1;
        box-shadow: -20px 0 50px rgba(0, 0, 0, 0.8);
        pointer-events: none;
    }

    .shop-header h2 {
        font-size: 2rem;
        font-weight: 800;
        color: #ff3333;
        text-shadow: 0 0 15px rgba(255, 0, 0, 0.6);
        margin-bottom: 1.5rem;
    }

    .shop-tabs {
        display: flex;
        background: rgba(255, 0, 0, 0.05);
        padding: 5px;
        gap: 5px;
    }

    .shop-tabs button {
        flex: 1;
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.4);
        padding: 0.8rem;
        cursor: pointer;
        font-weight: 700;
        font-size: 0.9rem;
        transition: all 0.3s ease;
    }

    .shop-tabs button.active {
        background: rgba(255, 0, 0, 0.15);
        color: #ff6666;
        border: 1px solid rgba(255, 0, 0, 0.3);
    }

    .shop-content {
        flex: 1;
        overflow-y: auto;
        padding-right: 0.5rem;
    }

    .shop-list {
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
    }

    .shop-item {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        padding: 1.2rem;
        border-radius: 4px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        transition: all 0.2s ease;
    }

    .shop-item:hover {
        background: rgba(255, 0, 0, 0.05);
        border-color: rgba(255, 0, 0, 0.2);
    }

    .item-info h3 {
        font-size: 1rem;
        margin: 0 0 0.3rem 0;
        color: #eee;
    }

    .item-info p {
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.4);
        margin: 0;
    }

    .buy-button {
        background: rgba(255, 0, 0, 0.1);
        border: 1px solid rgba(255, 0, 0, 0.3);
        color: #ff4444;
        padding: 0.6rem 1rem;
        font-weight: 800;
        font-size: 0.9rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .buy-button:hover:not(:disabled) {
        background: #ff4444;
        color: white;
        box-shadow: 0 0 15px rgba(255, 68, 68, 0.4);
    }

    .buy-button:disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }

    /* Gem Supplies Styles */
    .gem-button {
        border-color: rgba(138, 43, 226, 0.4);
        background: rgba(138, 43, 226, 0.05);
        color: #e0b0ff;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 5rem;
        justify-content: center;
    }

    .gem-button:hover:not(:disabled) {
        background: #8a2be2;
        border-color: #a44cff;
        color: white;
        box-shadow: 0 0 20px rgba(138, 43, 226, 0.5);
    }

    .gem-button .gem-icon {
        color: #a44cff;
        font-size: 1.1rem;
        text-shadow: 0 0 10px rgba(138, 43, 226, 0.8);
    }

    .item-active {
        border-color: rgba(138, 43, 226, 0.6) !important;
        background: rgba(138, 43, 226, 0.08) !important;
        box-shadow: inset 0 0 15px rgba(138, 43, 226, 0.1);
    }

    .timer {
        display: block;
        font-size: 0.75rem;
        color: #a44cff;
        font-weight: 800;
        margin-top: 0.5rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .cursed-button {
        border-color: rgba(255, 0, 0, 0.4);
        background: rgba(255, 0, 0, 0.05);
        color: #ff3333;
    }

    .owned-tag {
        display: inline-block;
        margin-top: 0.5rem;
        font-size: 0.7rem;
        color: #ff3333;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .synergy-section {
        margin-top: 2rem;
        padding-top: 1.5rem;
        border-top: 1px solid rgba(255, 0, 0, 0.2);
    }

    .synergy-section h4 {
        color: #ff3333;
        font-size: 0.9rem;
        margin-bottom: 1rem;
        text-transform: uppercase;
    }

    .synergy-item {
        padding: 0.8rem;
        background: rgba(255, 255, 255, 0.02);
        border-radius: 4px;
        margin-bottom: 0.8rem;
        opacity: 0.4;
        transition: all 0.3s ease;
    }

    .synergy-item.active {
        opacity: 1;
        background: rgba(255, 0, 0, 0.08);
        border-left: 3px solid #ff3333;
        box-shadow: 0 0 15px rgba(255, 0, 0, 0.1);
    }

    .synergy-item strong {
        display: block;
        font-size: 0.85rem;
        color: #fff;
    }

    .synergy-item p {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.5);
        margin: 0.2rem 0 0 0;
    }

    .footer-actions {
        margin-top: auto;
        padding-top: 2rem;
    }

    .continue-button {
        width: 100%;
        padding: 1.2rem;
        background: #ff3333;
        color: white;
        border: none;
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 2px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 5px 15px rgba(255, 0, 0, 0.3);
    }

    .continue-button:hover {
        background: #ff5555;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(255, 0, 0, 0.5);
    }

    .animate-slide-right {
        animation: slideRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes slideRight {
        0% {
            transform: translateX(100%);
        }
        100% {
            transform: translateX(0);
        }
    }
</style>
