import * as THREE from 'three';
import { type CoinResult } from '../logic/coinFlip';

export class CoinFlipManager {
    private scene: THREE.Scene;
    private coin: THREE.Mesh | null = null;
    
    // Animation state
    private isAnimating = false;
    private startTime = 0;
    private duration = 1.2; // base seconds
    private currentDuration = 1.2;
    private startPosition = new THREE.Vector3();
    private targetResult: CoinResult | null = null;
    private maxHeight = 1.5;
    
    constructor(scene: THREE.Scene) {
        this.scene = scene;
    }

    public init(position: THREE.Vector3) {
        const geometry = new THREE.CylinderGeometry(0.04, 0.04, 0.007, 32);
        
        // Textures for faces
        const texCara = this.createCoinTexture('CARA');
        const texCruz = this.createCoinTexture('CRUZ');

        // Materials
        const materialGoldSide = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 1.0,
            roughness: 0.2,
            emissive: 0xffd700,
            emissiveIntensity: 0.05 // Very subtle glow for the edge
        });

        const materialCara = new THREE.MeshStandardMaterial({
            map: texCara,
            metalness: 0.8,
            roughness: 0.3,
            emissive: 0xffd700,
            emissiveIntensity: 0.25 // Bright enough to see in dark
        });

        const materialCruz = new THREE.MeshStandardMaterial({
            map: texCruz,
            metalness: 0.8,
            roughness: 0.3,
            emissive: 0xffd700,
            emissiveIntensity: 0.25
        });

        const materials = [
            materialGoldSide, // Side
            materialCara,      // Top
            materialCruz       // Bottom
        ];

        this.coin = new THREE.Mesh(geometry, materials);
        this.coin.position.copy(position);
        
        // Vertical orientation (standing on edge)
        this.coin.rotation.y = Math.PI / 2;
        
        this.coin.castShadow = true;
        this.coin.receiveShadow = true;

        this.scene.add(this.coin);
        this.startPosition.copy(position);
    }

    private createCoinTexture(text: string): THREE.CanvasTexture {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d')!;
        
        // Background gold
        ctx.fillStyle = '#ccac00';
        ctx.fillRect(0, 0, 256, 256);
        
        // Outer ring
        ctx.beginPath();
        ctx.arc(128, 128, 120, 0, Math.PI * 2);
        ctx.strokeStyle = '#8a7100';
        ctx.lineWidth = 15;
        ctx.stroke();

        // Inner circle
        ctx.beginPath();
        ctx.arc(128, 128, 100, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd700';
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#332200';
        ctx.font = 'bold 50px "Grenze Gotisch", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Add a subtle drop shadow to text
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        ctx.fillText(text, 128, 128);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return texture;
    }

    public startFlip(result: CoinResult, speedMultiplier: number = 1.0) {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.startTime = performance.now();
        this.targetResult = result;
        this.currentDuration = this.duration / speedMultiplier;
    }

    public update(delta: number) {
        if (!this.isAnimating || !this.coin) return;

        const now = performance.now();
        const elapsed = (now - this.startTime) / 1000;
        const t = Math.min(elapsed / this.currentDuration, 1.0);

        // Parabolic jump logic
        // y = startY + 4 * maxHeight * t * (1 - t)
        const jumpY = 4 * this.maxHeight * t * (1 - t);
        this.coin.position.y = this.startPosition.y + jumpY;

        // Rotation logic
        // We want many spins. Let's say 5 full rotations (10*PI).
        const totalSpins = 10 * Math.PI;
        
        // Determine final rotation based on result
        // Initial rotation was standing on edge (Z = PI/2)
        // To land flat:
        // Cara (Top face up) -> Rotation X = 0, Z = 0
        // Cruz (Bottom face up) -> Rotation X = PI, Z = 0
        
        let finalRotationX = 0;
        if (this.targetResult === 'cruz') {
            finalRotationX = Math.PI;
        }

        // Apply rotation
        // Spin around the axis that was horizontal (X axis in this case)
        this.coin.rotation.x = t * (totalSpins + finalRotationX);
        
        // Smoothly transition Z rotation back to 0 as we land
        this.coin.rotation.z = (Math.PI / 2) * (1 - t);

        if (t >= 1.0) {
            this.isAnimating = false;
            this.coin.position.copy(this.startPosition);
            this.coin.rotation.set(finalRotationX, 0, 0);
        }
    }

    public getIsAnimating() {
        return this.isAnimating;
    }
}
