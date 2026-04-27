<script lang="ts">
    import { fade } from "svelte/transition";
    import { gameState } from "../logic/gameState.svelte";

    const storyLines = [
        "Has hecho bastante ruido últimamente...",
        "No sabemos quién eres, y no nos importa. Pero nos debes algo.",
        "Ese dinero que tanto te ha costado conseguir... es nuestro ahora.",
        "Tienes 5 minutos para conseguir el doble de lo que tenías.",
        "Si no lo logras, tú y tu pequeña racha de suerte desapareceréis."
    ];

    let currentLineIndex = $state(0);
    let displayedText = $state("");
    let isTyping = $state(false);
    let typeIndex = 0;
    const typingSpeed = 50;
    let typingInterval: any;

    let hasStarted = $state(false);

    // Ensure state is fresh on mount
    currentLineIndex = 0;
    displayedText = "";
    hasStarted = false;

    // Reduced delay to avoid "stuck" feeling
    setTimeout(() => {
        hasStarted = true;
        startTyping(storyLines[0]);
    }, 1000);

    function startTyping(text: string) {
        if (typingInterval) clearInterval(typingInterval);
        displayedText = "";
        isTyping = true;
        typeIndex = 0;
        
        typingInterval = setInterval(() => {
            if (typeIndex < text.length) {
                displayedText += text[typeIndex];
                typeIndex++;
            } else {
                isTyping = false;
                clearInterval(typingInterval);
                typingInterval = null;
            }
        }, typingSpeed);
    }

    function skipTyping() {
        if (!hasStarted) return;
        if (isTyping) {
            if (typingInterval) clearInterval(typingInterval);
            typingInterval = null;
            displayedText = storyLines[currentLineIndex];
            isTyping = false;
        } else {
            nextLine();
        }
    }

    function nextLine() {
        if (currentLineIndex < storyLines.length - 1) {
            currentLineIndex++;
            startTyping(storyLines[currentLineIndex]);
        } else {
            // End of story: fade out text first
            hasStarted = false;
            setTimeout(() => {
                gameState.enterPerksPhase();
            }, 1000); // Reduced delay
        }
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Enter" || event.key === " ") {
            skipTyping();
        }
    }

    function bagDrop(node: Element, { duration = 300 }) {
        return {
            duration,
            css: (t: number, u: number) => {
                return `transform: translateY(${-u * 100}%);`;
            }
        };
    }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div 
    class="mafia-overlay"
    transition:bagDrop={{ duration: 250 }}
    onclick={skipTyping}
    onkeydown={handleKeyDown}
>
    {#if hasStarted}
        <div class="dialogue-box" transition:fade={{ duration: 1000 }}>
            <div class="speaker-name">???</div>
            <div class="text-content">
                {displayedText}
                {#if isTyping}
                    <span class="cursor">_</span>
                {/if}
            </div>
            
            {#if !isTyping}
                <div class="continue-hint" transition:fade>Haz clic para continuar...</div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .mafia-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: #000;
        z-index: 5000; /* Very high z-index to cover everything */
        display: flex;
        justify-content: center;
        align-items: center;
        pointer-events: auto; /* Capture clicks */
    }

    .dialogue-box {
        max-width: 800px;
        width: 90%;
        padding: 3rem;
        position: relative;
        text-align: center;
    }

    .speaker-name {
        font-family: 'Grenze Gotisch', cursive;
        font-size: 2rem;
        color: #ff3333;
        margin-bottom: 2rem;
        text-shadow: 0 0 15px rgba(255, 0, 0, 0.5);
    }

    .text-content {
        font-family: 'Grenze Gotisch', cursive;
        font-size: 2.5rem;
        color: #fff;
        line-height: 1.4;
        min-height: 100px;
        text-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
    }

    .cursor {
        animation: blink 0.8s infinite;
        color: #ff3333;
    }

    .continue-hint {
        margin-top: 3rem;
        color: rgba(255, 255, 255, 0.4);
        font-size: 1rem;
        letter-spacing: 2px;
        text-transform: uppercase;
        animation: pulse 2s infinite;
    }

    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
    }

    @keyframes pulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 0.8; }
    }
</style>
