<script lang="ts">
    interface Props {
        viewMode: "studio" | "game" | "perks";
        lightingMode: "studio" | "dark";
        showCameraDebug: boolean;
        isBartenderEditing: boolean;
        onSwitchView: (view: "studio" | "game" | "perks") => void;
        onToggleLighting: () => void;
        onToggleCameraDebug: () => void;
        onToggleBartenderEdit: () => void;
        onMoveBartender: (axis: "x" | "y" | "z", amount: number) => void;
        onRotateBartender: (amount: number) => void;
        onClose: () => void;
    }

    let props: Props = $props();

    // Defensive callback access
    const onMove = (axis: "x" | "y" | "z", amount: number) => (props.onMoveBartender || (() => {}))(axis, amount);
    const onRotate = (amount: number) => (props.onRotateBartender || (() => {}))(amount);

    // Movement holding logic
    let moveInterval: any = null;

    function startMoving(axis: "x" | "y" | "z", amount: number) {
        onMove(axis, amount);
        moveInterval = setInterval(() => {
            onMove(axis, amount);
        }, 50);
    }

    function startRotating(amount: number) {
        onRotate(amount);
        moveInterval = setInterval(() => {
            onRotate(amount);
        }, 50);
    }

    function stopMoving() {
        if (moveInterval) {
            clearInterval(moveInterval);
            moveInterval = null;
        }
    }
</script>

<div class="settings-panel animate-in">
    <h2>Ajustes de Escena</h2>

    <div class="setting-item">
        <span>Vista de Cámara:</span>
        <div class="toggle-group vertical">
            <button
                class:active={props.viewMode === "studio"}
                onclick={() => props.onSwitchView("studio")}
                >Libre (Studio)</button
            >
            <button
                class:active={props.viewMode === "game"}
                onclick={() => props.onSwitchView("game")}
                >Juego (Principal)</button
            >
            <button
                class:active={props.viewMode === "perks"}
                onclick={() => props.onSwitchView("perks")}
                >Perks (Mejoras)</button
            >
        </div>
    </div>

    <div class="setting-item">
        <span>Iluminación:</span>
        <button class="ui-action-button" onclick={props.onToggleLighting}>
            {props.lightingMode === "studio" ? "☀️ Studio" : "🌙 Dark"}
        </button>
    </div>

    {#if props.viewMode === "studio"}
        <div class="setting-item">
            <span>Debug Cámara:</span>
            <button 
                class="ui-action-button" 
                class:active-debug={props.showCameraDebug}
                onclick={props.onToggleCameraDebug}
            >
                {props.showCameraDebug ? "📍 ON" : "📍 OFF"}
            </button>
        </div>

        <div class="setting-item">
            <span>Editar Bartender:</span>
            <button 
                class="ui-action-button" 
                class:active-debug={props.isBartenderEditing}
                onclick={props.onToggleBartenderEdit}
            >
                {props.isBartenderEditing ? "🕴️ EDITANDO" : "🕴️ OFF"}
            </button>
        </div>

        {#if props.isBartenderEditing}
            <div class="bartender-controls animate-in">
                <div class="control-row">
                    <span>POSICIÓN</span>
                    <div class="axis-group">
                        <div class="axis-label">X</div>
                        <button onmousedown={() => startMoving('x', -0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>-</button>
                        <button onmousedown={() => startMoving('x', 0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>+</button>
                    </div>
                    <div class="axis-group">
                        <div class="axis-label">Y</div>
                        <button onmousedown={() => startMoving('y', -0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>-</button>
                        <button onmousedown={() => startMoving('y', 0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>+</button>
                    </div>
                    <div class="axis-group">
                        <div class="axis-label">Z</div>
                        <button onmousedown={() => startMoving('z', -0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>-</button>
                        <button onmousedown={() => startMoving('z', 0.02)} onmouseup={stopMoving} onmouseleave={stopMoving}>+</button>
                    </div>
                </div>

                <div class="control-row">
                    <span>ROTACIÓN</span>
                    <div class="axis-group full">
                        <button onmousedown={() => startRotating(-0.05)} onmouseup={stopMoving} onmouseleave={stopMoving}>↺ Girar Izquierda</button>
                        <button onmousedown={() => startRotating(0.05)} onmouseup={stopMoving} onmouseleave={stopMoving}>Girar Derecha ↻</button>
                    </div>
                </div>
            </div>
        {/if}
    {/if}

    <button class="close-settings" onclick={props.onClose}
        >Cerrar</button
    >
</div>

<style>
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

    .bartender-controls {
        background: rgba(255, 0, 0, 0.05);
        border: 1px solid rgba(255, 0, 0, 0.2);
        padding: 1rem;
        border-radius: 4px;
        margin-top: 1rem;
    }

    .control-row {
        margin-bottom: 1rem;
    }

    .control-row:last-child {
        margin-bottom: 0;
    }

    .axis-group {
        display: flex;
        gap: 0.5rem;
        align-items: center;
        margin-top: 0.5rem;
    }

    .axis-group.full {
        flex-direction: row;
        justify-content: stretch;
    }

    .axis-group.full button {
        flex: 1;
    }

    .axis-label {
        font-family: monospace;
        font-weight: bold;
        color: #ff4444;
        width: 1rem;
    }

    .axis-group button {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        padding: 0.4rem 0.8rem;
        cursor: pointer;
        border-radius: 2px;
        font-weight: bold;
        transition: all 0.2s;
    }

    .axis-group button:hover {
        background: #ff4444;
        border-color: #ff4444;
    }

    .settings-panel::before {
        content: "";
        position: absolute;
        inset: 0;
        background: rgba(15, 15, 15, 0.95);
        border: 1px solid rgba(255, 0, 0, 0.3);
        z-index: -1;
        border-radius: 4px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        pointer-events: none;
    }

    .settings-panel h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        font-weight: 800;
        letter-spacing: 2px;
        color: #ff3333;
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

    .toggle-group.vertical {
        flex-direction: column;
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

    .ui-action-button.active-debug {
        background: rgba(0, 119, 255, 0.2);
        border-color: #0077ff;
        color: #0077ff;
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
