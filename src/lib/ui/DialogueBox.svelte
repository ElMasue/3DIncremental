<script lang="ts">

    import { dialogue } from "../logic/dialogue.svelte";
    import { fly, fade } from "svelte/transition";

    let displayedText = $state("");
    let isTyping = $state(false);
    let typeIndex = 0;
    const typingSpeed = 30;

    let typingInterval: any;

    $effect(() => {
        // Reset typing when node changes
        const text = dialogue.currentNode?.text || "";
        startTyping(text);
        return () => {
            if (typingInterval) clearInterval(typingInterval);
        };
    });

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
        if (isTyping && dialogue.currentNode) {
            if (typingInterval) clearInterval(typingInterval);
            typingInterval = null;
            displayedText = dialogue.currentNode.text;
            isTyping = false;
        }
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Enter" || event.key === " ") {
            skipTyping();
        }
    }
</script>

{#if dialogue.isOpen && dialogue.currentNode}
    <div 
        class="dialogue-container"
        transition:fly={{ y: 50, duration: 500 }}
    >
        <div 
            class="dialogue-box" 
            onclick={skipTyping} 
            onkeydown={handleKeyDown}
            role="button"
            tabindex="0"
            aria-label="Saltar texto de diálogo"
        >
            <div class="bartender-name">Bartender</div>
            
            <div class="text-content">
                {displayedText}
                {#if isTyping}
                    <span class="cursor">_</span>
                {/if}
            </div>

            {#if !isTyping && dialogue.currentNode.options.length > 0}
                <div class="options-container" in:fade={{ delay: 200 }}>
                    {#each dialogue.currentNode.options as option, i}
                        <button 
                            class="option-button" 
                            onclick={() => dialogue.selectOption(option)}
                            style="animation-delay: {i * 0.1}s"
                        >
                            <span class="bullet">◈</span> {option.text}
                        </button>
                    {/each}
                </div>
            {/if}
        </div>
    </div>
{/if}

<style>
    .dialogue-container {
        position: absolute;
        bottom: 5rem;
        left: 50%;
        transform: translateX(-50%);
        width: 100%;
        max-width: 800px;
        padding: 0 2rem;
        pointer-events: auto;
        z-index: 3000;
        display: flex;
        justify-content: center;
    }

    .dialogue-box {
        width: 100%;
        background: rgba(10, 0, 0, 0.9);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 0, 0, 0.2);
        padding: 2.5rem;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8),
                    inset 0 0 30px rgba(255, 0, 0, 0.05);
        color: white;
        position: relative;
    }

    .dialogue-box::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 4px;
        height: 100%;
        background: linear-gradient(to bottom, transparent, #ff3333, transparent);
    }

    .bartender-name {
        position: absolute;
        top: -1.2rem;
        left: 2rem;
        background: #ff3333;
        padding: 0.3rem 1.2rem;
        font-weight: 900;
        font-size: 0.9rem;
        letter-spacing: 2px;
        text-transform: uppercase;
        box-shadow: 0 0 15px rgba(255, 0, 0, 0.4);
    }

    .text-content {
        font-size: 1.25rem;
        line-height: 1.6;
        min-height: 4rem;
        margin-bottom: 2rem;
        font-weight: 500;
        color: #eee;
    }

    .cursor {
        animation: blink 0.8s infinite;
        color: #ff3333;
    }

    .options-container {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
    }

    .option-button {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 1rem 1.5rem;
        color: rgba(255, 255, 255, 0.7);
        text-align: left;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        font-size: 1.1rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 1rem;
        animation: slideIn 0.4s ease both;
    }

    .option-button:hover {
        background: rgba(255, 0, 0, 0.1);
        border-color: #ff3333;
        color: white;
        transform: translateX(10px);
        box-shadow: -5px 0 15px rgba(255, 0, 0, 0.2);
    }

    .option-button .bullet {
        color: #ff3333;
        transition: transform 0.3s;
    }

    .option-button:hover .bullet {
        transform: rotate(90deg);
    }

    @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @media (max-width: 768px) {
        .dialogue-container {
            bottom: 2rem;
            padding: 0 1rem;
        }
    }
</style>
