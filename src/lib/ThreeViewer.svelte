<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { SceneManager } from "./three/SceneManager";
    import { economy } from "./logic/economy.svelte";
    import { upgrades } from "./logic/upgrades.svelte";
    import { passives } from "./logic/passives.svelte";
    import { handleFlipResult } from "./logic/actions";
    import * as THREE from "three";

    let canvas: HTMLCanvasElement;
    let sceneManager: SceneManager;
    let status = $state("Initializing...");
    let modelsLoaded = $state(0);
    let errors = $state<string[]>([]);
    let lightingMode = $state<"studio" | "dark">("studio");
    let bartenderAction = $state<"idle" | "cleaning" | "watching" | "levitating">("idle");
    let coinResult = $state<string | null>(null);
    let isFlipping = $state(false);

    let appMode = $state<"studio" | "game">("studio");
    let isSettingsOpen = $state(false);
    let isShopOpen = $state(false);
    let shopTab = $state<"upgrades" | "passive">("upgrades");

    // Game mode coordinates provided by user
    let gameCameraPos = $state<THREE.Vector3>(
        new THREE.Vector3(1.59, 0.79, -0.62),
    );
    let gameCameraTarget = $state<THREE.Vector3>(
        new THREE.Vector3(25.28, -0.0, -8.47),
    );

    onMount(async () => {
        if (canvas) {
            try {
                sceneManager = new SceneManager(canvas);
                status = "Loading models...";

                // Initial lighting mode
                sceneManager.setLightingMode(lightingMode);

                const modelFiles = [
                    {
                        path: "ProgrammaticBartender",
                        pos: new THREE.Vector3(3.1, 0.18, -1.2),
                        size: 1.4,
                    },
                    {
                        path: "/assets/bar/source/Bar.fbx",
                        pos: new THREE.Vector3(3, 0, 0),
                        size: 4,
                    },
                ];

                for (const file of modelFiles) {
                    try {
                        await sceneManager.loadModel(
                            file.path,
                            file.pos,
                            file.size,
                        );
                        modelsLoaded++;
                    } catch (e) {
                        console.error(`Failed to load ${file.path}:`, e);
                        errors.push(
                            file.path.split("/").pop() || "Unknown Model",
                        );
                    }
                }

                status =
                    modelsLoaded === modelFiles.length
                        ? "Active"
                        : `Error: ${errors.length}`;
            } catch (error) {
                console.error("Initialization failed:", error);
                status = "Failed";
            }

            window.addEventListener("resize", handleResize);
        }
    });

    onDestroy(() => {
        if (sceneManager) {
            sceneManager.dispose();
        }
        window.removeEventListener("resize", handleResize);
    });

    function handleResize() {
        if (sceneManager) {
            sceneManager.onResize();
        }
    }

    function toggleLighting() {
        lightingMode = lightingMode === "studio" ? "dark" : "studio";
        if (sceneManager) {
            sceneManager.setLightingMode(lightingMode);
        }
    }

    function toggleBartender() {
        if (bartenderAction === "idle") bartenderAction = "cleaning";
        else if (bartenderAction === "cleaning") bartenderAction = "watching";
        else if (bartenderAction === "watching") bartenderAction = "levitating";
        else bartenderAction = "idle";
        
        if (sceneManager) {
            sceneManager.setBartenderMode(bartenderAction);
        }
    }

    $effect(() => {
        // Adding bartenderAction as a dependency resets the 30s timer on manual interaction
        const currentAction = bartenderAction;
        const interval = setInterval(() => {
            if (bartenderAction === "idle") {
                bartenderAction = "cleaning";
            } else if (bartenderAction === "cleaning") {
                bartenderAction = "idle";
            } else {
                return; // Don't cycle if in watching or levitating
            }

            if (sceneManager) {
                sceneManager.setBartenderMode(bartenderAction);
            }
        }, 30000);

        return () => clearInterval(interval);
    });

    function toggleSettings() {
        isSettingsOpen = !isSettingsOpen;
        if (isSettingsOpen) isShopOpen = false;
    }

    function toggleShop() {
        isShopOpen = !isShopOpen;
        if (isShopOpen) isSettingsOpen = false;
    }

    function switchAppMode(mode: "studio" | "game") {
        appMode = mode;
        if (sceneManager) {
            sceneManager.setAppMode(mode, gameCameraPos, gameCameraTarget);
        }
    }

    function flipCoin() {
        if (sceneManager && !isFlipping) {
            isFlipping = true;
            coinResult = "...";
            
            const prob = upgrades.headsProbability;
            const speed = upgrades.flipSpeedMultiplier;
            const result = sceneManager.flipCoinAction(prob, speed);

            if (!result) {
                isFlipping = false;
                return;
            }

            const animationDuration = 1200 / speed;

            setTimeout(() => {
                coinResult = result === "cara" ? "Cara!" : "Cruz!";
                handleFlipResult(result);
                isFlipping = false;
            }, animationDuration);
        }
    }
</script>

<div class="viewer-container" class:dark-mode={lightingMode === "dark"}>
    <canvas bind:this={canvas}></canvas>

    <!-- NEW UI STRUCTURE -->
    <!-- SVG Filters for "Melting" effect -->
    <svg style="position: absolute; width: 0; height: 0; opacity: 0; pointer-events: none;" aria-hidden="true" focusable="false">
        <defs>
            <filter id="melt-filter" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.01 0.15" numOctaves="3" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" />
            </filter>
            <filter id="turbid-filter" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
            </filter>
        </defs>
    </svg>

    <div class="ui-overlay">
        <!-- Top Left: Config & Money -->
        <div class="top-left-group">
            <button
                class="gear-button"
                onclick={toggleSettings}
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

            <!-- Money Counter -->
            <div class="money-counter animate-pop">
                <span class="currency">$</span>
                <span class="amount">{economy.money.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
        </div>

        <!-- Dynamic Menu / Panels -->
        {#if isSettingsOpen}
            <div class="settings-panel animate-in">
                <h2>Ajustes de Escena</h2>

                <div class="setting-item">
                    <span>Modo de App:</span>
                    <div class="toggle-group">
                        <button
                            class:active={appMode === "studio"}
                            onclick={() => switchAppMode("studio")}
                            >Studio</button
                        >
                        <button
                            class:active={appMode === "game"}
                            onclick={() => switchAppMode("game")}>Juego</button
                        >
                    </div>
                </div>

                <div class="setting-item">
                    <span>Iluminación:</span>
                    <button class="ui-action-button" onclick={toggleLighting}>
                        {lightingMode === "studio" ? "☀️ Studio" : "🌙 Dark"}
                    </button>
                </div>

                <button class="close-settings" onclick={toggleSettings}
                    >Cerrar</button
                >
            </div>
        {/if}

        <!-- Shop Sidebar (Mejoras/Suministros) -->
        {#if isShopOpen}
            <div class="shop-sidebar animate-slide-right">
                <div class="shop-header">
                    <h2>Mercado Oscuro</h2>
                    <div class="shop-tabs">
                        <button
                            class:active={shopTab === "upgrades"}
                            onclick={() => (shopTab = "upgrades")}
                            >Mejoras</button
                        >
                        <button
                            class:active={shopTab === "passive"}
                            onclick={() => (shopTab = "passive")}
                            >Suministros</button
                        >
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
                    {:else}
                        <div class="shop-list">
                            {#each passives.items as item}
                                <div class="shop-item">
                                    <div class="item-info">
                                        <h3>{item.name}</h3>
                                        <p>
                                            {item.count} poseídos | +${(item.baseIncome * item.count).toFixed(2)}/s
                                        </p>
                                    </div>
                                    <button
                                        class="buy-button"
                                        onclick={() =>
                                            passives.buyItem(item.id)}
                                        disabled={economy.money <
                                            passives.getCost(item)}
                                    >
                                        ${passives.getCost(item).toFixed(2)}
                                    </button>
                                </div>
                            {/each}
                        </div>
                    {/if}
                </div>
            </div>
        {/if}

        <!-- Game Controls (Juego) -->
        {#if appMode === "game"}
            <div class="game-controls animate-in">
                <button
                    class="game-flip-button"
                    onclick={flipCoin}
                    disabled={isFlipping}
                >
                    <div class="glow-effect"></div>
                    <span class="icon">🪙</span>
                    <span class="btn-label">{isFlipping ? "GIRANDO..." : "LANZAR MONEDA"}</span>
                </button>
            </div>
        {/if}

        <!-- Shop Pull Tab (Toggle) -->
        {#if appMode === "game"}
            <button
                class="shop-pull-tab animate-pull-tab"
                class:open={isShopOpen}
                onclick={toggleShop}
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
                <span class="tab-label">{isShopOpen ? "CERRAR" : "TIENDA"}</span
                >
            </button>
        {/if}

        <!-- Studio Only HUD -->
        {#if appMode === "studio"}
            <div class="studio-controls animate-in">
                <div class="button-card">
                    <button class="ui-button" onclick={toggleBartender}>
                        <span class="icon">
                            {#if bartenderAction === "idle"}🧍{:else if bartenderAction === "cleaning"}🧽{:else if bartenderAction === "watching"}👁️{:else}✨{/if}
                        </span>
                        {#if bartenderAction === "idle"}Idle{:else if bartenderAction === "cleaning"}Limpiando...{:else if bartenderAction === "watching"}Observando...{:else}Levitando...{/if}
                    </button>

                    <button
                        class="ui-button flip-button"
                        onclick={flipCoin}
                        disabled={isFlipping}
                    >
                        <span class="icon">🪙</span>
                        {isFlipping ? "Girando..." : "Lanzar Moneda"}
                    </button>
                </div>
            </div>

            <div class="status-badge">
                <div class="dot" class:error={errors.length > 0}></div>
                {status} | {modelsLoaded} Objetos
            </div>
        {/if}

        <!-- Coin Result (Always visible if exists) -->
        {#if coinResult}
            <div class="coin-notification animate-pop">
                Resultado: <strong>{coinResult}</strong>
            </div>
        {/if}
    </div>
</div>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Nosifer&family=Grenze+Gotisch:wght@100..900&display=swap');

    .viewer-container {
        position: relative;
        width: 100vw;
        height: 100vh;
        overflow: hidden;
        background: #0a0a0a;
        transition: background 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .viewer-container.dark-mode {
        background: #050000;
    }

    canvas {
        display: block;
        width: 100%;
        height: 100%;
    }

    .ui-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        color: white;
        font-family: "Grenze Gotisch", serif;
    }

    /* Top Left Group */
    .top-left-group {
        position: absolute;
        top: 3rem;
        left: 3rem;
        display: flex;
        align-items: center;
        gap: 1.5rem;
        pointer-events: none;
    }

    /* Gear Button */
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

    /* Money Counter */
    .money-counter {
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 215, 0, 0.3);
        padding: 0.6rem 1.5rem;
        clip-path: polygon(2% 0%, 98% 2%, 100% 15%, 98% 35%, 100% 70%, 97% 98%, 15% 95%, 2% 100%, 0% 80%, 3% 50%, 0% 10%);
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        gap: 0.8rem;
        pointer-events: auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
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

    /* Settings Panel */
    .settings-panel {
        position: absolute;
        top: 7.5rem;
        left: 3rem;
        width: 20rem;
        padding: 1.5rem;
        pointer-events: auto;
        z-index: 100;
        background: none !important;
        border: none !important;
        box-shadow: none !important;
    }

    .settings-panel::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(15, 15, 15, 0.95);
        border: 1px solid rgba(255, 0, 0, 0.3);
        filter: url(#melt-filter);
        clip-path: polygon(0 2%, 100% 0, 98% 25%, 100% 50%, 97% 75%, 100% 100%, 75% 98%, 50% 100%, 25% 97%, 0 100%, 2% 75%, 0 50%, 3% 25%);
        z-index: -1;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        pointer-events: none;
    }

    .settings-panel h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        font-weight: 400;
        letter-spacing: 2px;
        color: #ff3333;
        font-family: "Nosifer", cursive;
        text-shadow: 0 0 10px rgba(255, 0, 0, 0.5);
    }

    .setting-item {
        margin-bottom: 1.5rem;
    }

    .setting-item span {
        display: block;
        font-size: 0.85rem;
        color: rgba(255, 255, 255, 0.5);
        margin-bottom: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .toggle-group {
        display: flex;
        background: rgba(255, 255, 255, 0.05);
        padding: 4px;
        gap: 4px;
    }

    .toggle-group button {
        flex: 1;
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.5);
        padding: 0.6rem;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 600;
        transition: all 0.3s ease;
    }

    .toggle-group button.active {
        background: #0077ff;
        color: white;
        box-shadow: 0 4px 12px rgba(0, 119, 255, 0.4);
    }

    .ui-action-button {
        width: 100%;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        padding: 0.8rem;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.2s ease;
    }

    .ui-action-button:hover {
        background: rgba(255, 255, 255, 0.15);
    }

    .close-settings {
        width: 100%;
        margin-top: 1rem;
        background: none !important;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.3);
        padding: 0.5rem;
        cursor: pointer;
        font-size: 0.8rem;
        transition: all 0.3s ease;
    }

    .close-settings:hover {
        color: white;
        border-color: rgba(255, 255, 255, 0.3);
    }

    /* Shop Sidebar */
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
        filter: url(#melt-filter);
        clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 3% 85%, 1% 70%, 4% 50%, 1% 30%, 3% 15%);
        z-index: -1;
        box-shadow: -20px 0 50px rgba(0, 0, 0, 0.8);
        pointer-events: none;
    }

    .shop-header h2 {
        font-size: 2rem;
        font-weight: 400;
        color: #ff3333;
        text-shadow: 0 0 15px rgba(255, 0, 0, 0.6);
        margin-bottom: 1.5rem;
        font-family: "Nosifer", cursive;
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
        clip-path: polygon(1% 1%, 99% 0%, 100% 20%, 98% 50%, 100% 80%, 99% 99%, 80% 98%, 50% 100%, 20% 98%, 1% 99%, 0% 80%, 2% 50%, 0% 20%);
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

    /* Shop Pull Tab */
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
        filter: url(#turbid-filter);
        clip-path: polygon(0 0, 100% 5%, 100% 95%, 0% 100%, 10% 80%, 5% 60%, 15% 50%, 5% 40%, 10% 20%);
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
        right: 30rem;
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
        margin-top: 0.5rem;
        font-family: "Grenze Gotisch", serif;
        font-weight: 800;
    }

    .shop-pull-tab:hover {
        box-shadow: -15px 0 40px rgba(255, 68, 68, 0.5);
    }

    /* Studio Controls */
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
        clip-path: polygon(2% 2%, 98% 0%, 100% 20%, 97% 50%, 100% 80%, 98% 98%, 80% 100%, 50% 97%, 20% 100%, 2% 98%, 0% 80%, 3% 50%, 0% 20%);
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

    /* Notifications */
    .coin-notification {
        position: absolute;
        bottom: 10rem;
        right: 15rem;
        background: linear-gradient(135deg, #ffd700, #ff8800);
        color: black;
        padding: 1rem 1.5rem;
        clip-path: polygon(0% 15%, 15% 15%, 15% 0%, 85% 0%, 85% 15%, 100% 15%, 100% 85%, 85% 85%, 85% 100%, 15% 100%, 15% 85%, 0% 85%);
        font-weight: 400;
        font-family: "Nosifer", cursive;
        font-size: 1.2rem;
        box-shadow: 0 10px 30px rgba(255, 136, 0, 0.3);
        z-index: 1000;
    }

    /* Game Controls (Juego) */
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
        cursor: pointer;
        font-weight: 400;
        font-family: "Nosifer", cursive;
        letter-spacing: 2px;
        text-transform: uppercase;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        overflow: hidden;
        background: transparent;
        border: none;
    }

    .game-flip-button::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(20, 0, 0, 0.95);
        border: 2px solid #ff4444;
        filter: url(#turbid-filter);
        clip-path: polygon(5% 0%, 95% 0%, 100% 30%, 95% 60%, 100% 100%, 50% 95%, 0% 100%, 5% 60%, 0% 30%);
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

    /* Animations */
    .animate-in {
        animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .animate-pop {
        animation: pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    }

    .animate-slide-right {
        animation: slideRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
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

    @keyframes slideRight {
        0% {
            transform: translateX(100%);
        }
        100% {
            transform: translateX(0);
        }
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
