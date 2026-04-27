<script lang="ts">
    import * as THREE from "three";

    interface Props {
        position?: THREE.Vector3;
        rotation?: THREE.Euler;
    }

    let { 
        position = new THREE.Vector3(), 
        rotation = new THREE.Euler() 
    }: Props = $props();

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
    }

    function formatVector(v: THREE.Vector3 = new THREE.Vector3()) {
        return `new THREE.Vector3(${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)})`;
    }

    function formatRotation(r: THREE.Euler = new THREE.Euler()) {
        return `new THREE.Euler(${r.x.toFixed(2)}, ${r.y.toFixed(2)}, ${r.z.toFixed(2)})`;
    }

    function getDirection(rad: number = 0) {
        // Normalize angle to [0, 2PI]
        let angle = rad % (Math.PI * 2);
        if (angle < 0) angle += Math.PI * 2;
        
        const deg = angle * (180 / Math.PI);
        if (deg >= 337.5 || deg < 22.5) return "SUR"; // Hacia la cámara (aprox)
        if (deg >= 22.5 && deg < 67.5) return "SUR-OESTE";
        if (deg >= 67.5 && deg < 112.5) return "OESTE";
        if (deg >= 112.5 && deg < 157.5) return "NOR-OESTE";
        if (deg >= 157.5 && deg < 202.5) return "NORTE";
        if (deg >= 202.5 && deg < 247.5) return "NOR-ESTE";
        if (deg >= 247.5 && deg < 292.5) return "ESTE";
        if (deg >= 292.5 && deg < 337.5) return "SUR-ESTE";
        return "CUALQUIERA";
    }
</script>

<div class="bartender-debug-overlay animate-in">
    <div class="header">
        <span class="icon">🕴️</span>
        <h3>BARTENDER DEBUG</h3>
    </div>

    <div class="debug-group">
        <div class="label">
            <span>POSICIÓN</span>
            <button class="copy-small" onclick={() => copyToClipboard(formatVector(position))}>Copiar</button>
        </div>
        <div class="value-row">
            <span class="coord">X: {position?.x?.toFixed(3) ?? "0.000"}</span>
            <span class="coord">Y: {position?.y?.toFixed(3) ?? "0.000"}</span>
            <span class="coord">Z: {position?.z?.toFixed(3) ?? "0.000"}</span>
        </div>
    </div>

    <div class="debug-group">
        <div class="label">
            <span>ROTACIÓN (Y)</span>
            <button class="copy-small" onclick={() => copyToClipboard(formatRotation(rotation))}>Copiar</button>
        </div>
        <div class="value-row">
            <span class="coord">Y: {rotation?.y?.toFixed(3) ?? "0.000"} rad</span>
            <span class="coord highlight">{getDirection(rotation?.y ?? 0)}</span>
        </div>
    </div>
</div>

<style>
    .highlight {
        color: #ff4444 !important;
        font-weight: bold;
    }
    .bartender-debug-overlay {
        position: absolute;
        bottom: 20rem; /* Above camera debug */
        left: 3rem;
        width: 18rem;
        background: rgba(40, 10, 10, 0.7); /* Slightly red theme for bartender */
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 68, 68, 0.3);
        border-radius: 4px;
        padding: 1rem;
        pointer-events: auto;
        z-index: 50;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
        font-family: "JetBrains Mono", "Roboto Mono", monospace;
    }

    .header {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        margin-bottom: 1rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        padding-bottom: 0.5rem;
    }

    .header h3 {
        margin: 0;
        font-size: 0.8rem;
        letter-spacing: 2px;
        color: #ff4444;
        font-weight: 800;
    }

    .debug-group {
        margin-bottom: 1rem;
    }

    .debug-group:last-child {
        margin-bottom: 0;
    }

    .label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .label span {
        font-size: 0.65rem;
        color: rgba(255, 255, 255, 0.4);
        letter-spacing: 1px;
    }

    .copy-small {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.6rem;
        padding: 2px 6px;
        cursor: pointer;
        border-radius: 2px;
        transition: all 0.2s;
    }

    .copy-small:hover {
        background: #ff4444;
        color: white;
        border-color: #ff4444;
    }

    .value-row {
        display: flex;
        justify-content: space-between;
        background: rgba(0, 0, 0, 0.3);
        padding: 0.6rem;
        border-radius: 3px;
    }

    .coord {
        font-size: 0.75rem;
        color: white;
    }

    .animate-in {
        animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes slideIn {
        0% {
            opacity: 0;
            transform: translateX(-20px);
        }
        100% {
            opacity: 1;
            transform: translateX(0);
        }
    }
</style>
