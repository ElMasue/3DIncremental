<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { SceneManager } from "./three/SceneManager";
    import { upgrades } from "./logic/upgrades.svelte";
    import { handleFlipResult } from "./logic/actions";
    import { flipCoin as calculateFlip } from "./logic/coinFlip";
    import * as THREE from "three";

    // UI Components
    import HUD from "./ui/HUD.svelte";
    import SettingsPanel from "./ui/SettingsPanel.svelte";
    import ShopSidebar from "./ui/ShopSidebar.svelte";
    import GameControls from "./ui/GameControls.svelte";
    import ShopPullTab from "./ui/ShopPullTab.svelte";
    import StudioHUD from "./ui/StudioHUD.svelte";
    import CoinNotification from "./ui/CoinNotification.svelte";
    import CameraDebugOverlay from "./ui/CameraDebugOverlay.svelte";
    import BartenderDebugOverlay from "./ui/BartenderDebugOverlay.svelte";
    import DialogueBox from "./ui/DialogueBox.svelte";
    import MafiaOverlay from "./ui/MafiaOverlay.svelte";
    import { dialogue } from "./logic/dialogue.svelte";
    import { gameState } from "./logic/gameState.svelte";

    let canvas: HTMLCanvasElement;
    let sceneManager: SceneManager;
    let status = $state("Initializing...");
    let modelsLoaded = $state(0);
    let errors = $state<string[]>([]);
    let lightingMode = $state<"studio" | "dark">("studio");
    let bartenderAction = $state<
        "idle" | "cleaning" | "watching" | "levitating"
    >("idle");
    let coinResult = $state<string | null>(null);
    let isFlipping = $state(false);

    let viewMode = $state<"studio" | "game" | "perks">("studio");
    let isIntroPlayed = false;
    let isSettingsOpen = $state(false);
    let isShopOpen = $state(false);
    let shopTab = $state<"upgrades" | "passive" | "cursed">("upgrades");

    let showCameraDebug = $state(false);
    let cameraStats = $state({
        position: new THREE.Vector3(),
        target: new THREE.Vector3(),
    });

    let isBartenderEditing = $state(false);
    let bartenderStats = $state({
        position: new THREE.Vector3(),
        rotation: new THREE.Euler(),
    });

    // Camera views configuration
    const cameraViews = {
        studio: { mode: "studio" },
        game: {
            mode: "game",
            pos: new THREE.Vector3(1.59, 0.79, -0.62),
            target: new THREE.Vector3(25.28, -0.0, -8.47),
        },
        perks: {
            mode: "game",
            pos: new THREE.Vector3(3.92, 0.92, -0.05),
            target: new THREE.Vector3(5.6, 0.0, -24.95),
        },
    } as const;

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
        if (isShopOpen) {
            isSettingsOpen = false;
        } else {
            dialogue.close();
        }
    }

    function toggleCameraDebug() {
        showCameraDebug = !showCameraDebug;
    }

    function toggleBartenderEdit() {
        isBartenderEditing = !isBartenderEditing;
        if (sceneManager) {
            sceneManager.setBartenderEditing(isBartenderEditing);
        }
    }

    function moveBartender(axis: "x" | "y" | "z", amount: number) {
        if (sceneManager) {
            sceneManager.moveBartender(axis, amount);
            bartenderStats = sceneManager.getBartenderStats();
        }
    }

    function rotateBartender(amount: number) {
        if (sceneManager) {
            sceneManager.rotateBartender(amount);
            bartenderStats = sceneManager.getBartenderStats();
        }
    }

    $effect(() => {
        if (!sceneManager) return;
        if (!showCameraDebug && !isBartenderEditing) return;

        const interval = setInterval(() => {
            if (showCameraDebug) {
                const stats = sceneManager.getCameraManager().getCameraStats();
                cameraStats = {
                    position: stats.position,
                    target: stats.target,
                };
            }
            if (isBartenderEditing) {
                bartenderStats = sceneManager.getBartenderStats();
            }
        }, 50);

        return () => clearInterval(interval);
    });

    function switchViewMode(view: "studio" | "game" | "perks") {
        viewMode = view;
        const config = cameraViews[view];
        if (sceneManager) {
            sceneManager.setAppMode(
                config.mode as "studio" | "game",
                "pos" in config ? config.pos : undefined,
                "target" in config ? config.target : undefined,
            );

            // Move bartender to specific position in perks mode
            if (view === "perks") {
                sceneManager.setBartenderOverridePosition(
                    new THREE.Vector3(3.96, -0.3, -1.26),
                );
            } else {
                sceneManager.setBartenderOverridePosition(null);
            }

            // Trigger intro dialogue on first game entry
            if (view === "game" && !isIntroPlayed) {
                isIntroPlayed = true;
                setTimeout(() => {
                    dialogue.startDialogue("intro");
                    gameState.startGame();
                }, 1000);
            } else if (view === "game") {
                gameState.startGame();
            }
        }
    }

    $effect(() => {
        if (gameState.isPerksCameraActive) {
            switchViewMode("perks");
            isShopOpen = true;
            shopTab = "cursed";
        } else if (viewMode === "perks") {
            switchViewMode("game");
            isShopOpen = false;
        }
    });

    function handleCanvasClick(event: MouseEvent) {
        if (
            !sceneManager ||
            dialogue.isOpen ||
            gameState.eventState === "playing_event"
        )
            return;

        sceneManager.onPointerDown(event.clientX, event.clientY, (target) => {
            if (target === "bartender") {
                if (gameState.eventState === "deadline_active") {
                    const mins = Math.floor(gameState.deadlineTime / 60);
                    const secs = gameState.deadlineTime % 60;
                    dialogue.say(
                        `Te quedan ${mins} minutos y ${secs} segundos. Date prisa.`,
                    );
                } else {
                    dialogue.startDialogue("click_generic");
                }
            }
        });
    }

    function flipCoin() {
        if (
            !sceneManager || isFlipping || gameState.eventState === "playing_event" || gameState.isPerksCameraActive
        ) {
            return;
        }
        isFlipping = true;
        coinResult = "...";

        const prob = upgrades.headsProbability;
        const speed = upgrades.flipSpeedMultiplier;

        // 1. Calculate result in LOGIC layer
        const result = calculateFlip(prob);

        // 2. Play animation in THREE layer
        sceneManager.playFlipAnimation(result, speed);

        const animationDuration = 1200 / speed;

        setTimeout(() => {
            coinResult = result === "cara" ? "Cara!" : "Cruz!";
            handleFlipResult(result);
            isFlipping = false;
        }, animationDuration);
    }
</script>

<div
    class="viewer-container"
    class:dark-mode={lightingMode === "dark"}
    onmousedown={handleCanvasClick}
    role="presentation"
>
    <canvas bind:this={canvas}></canvas>

    <div class="ui-overlay">
        <!-- Dialogue box (highest layer of overlay) -->
        <DialogueBox />

        <!-- Persistent HUD -->
        <HUD onToggleSettings={toggleSettings} />

        <!-- Panels -->
        {#if isSettingsOpen}
            <SettingsPanel
                {viewMode}
                {lightingMode}
                {showCameraDebug}
                {isBartenderEditing}
                onSwitchView={switchViewMode}
                onToggleLighting={toggleLighting}
                onToggleCameraDebug={toggleCameraDebug}
                onToggleBartenderEdit={toggleBartenderEdit}
                onMoveBartender={moveBartender}
                onRotateBartender={rotateBartender}
                onClose={toggleSettings}
            />
        {/if}

        {#if isShopOpen}
            <ShopSidebar
                {shopTab}
                onSwitchTab={(tab: "upgrades" | "passive" | "cursed") => (shopTab = tab)}
            />
        {/if}

        <!-- Mode Specific UI -->
        {#if viewMode === "game"}
            <GameControls {isFlipping} onFlip={flipCoin} />
            <ShopPullTab {isShopOpen} onToggleShop={toggleShop} />
        {:else if viewMode === "studio"}
            <StudioHUD
                {bartenderAction}
                {isFlipping}
                {status}
                {modelsLoaded}
                errorsCount={errors.length}
                onToggleBartender={toggleBartender}
                onFlip={flipCoin}
            />
        {/if}

        {#if showCameraDebug && viewMode === "studio"}
            <CameraDebugOverlay
                position={cameraStats.position}
                target={cameraStats.target}
            />
        {/if}

        {#if isBartenderEditing && viewMode === "studio"}
            <BartenderDebugOverlay
                position={bartenderStats.position}
                rotation={bartenderStats.rotation}
            />
        {/if}

        <!-- Notifications -->
        {#if coinResult}
            <CoinNotification {coinResult} />
        {/if}

        <!-- Events -->
        {#if gameState.eventState === "playing_event"}
            <MafiaOverlay />
        {/if}
    </div>
</div>

<style>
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
        color: white;
        pointer-events: none;
    }
</style>
