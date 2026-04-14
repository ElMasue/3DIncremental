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
        const geometry = new THREE.CylinderGeometry(0.08, 0.08, 0.015, 32);
        
        // Materials for top, bottom and side
        const materialGold = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 1.0,
            roughness: 0.2,
        });

        // We can use an array of materials for CylinderGeometry: [side, top, bottom]
        const materials = [
            materialGold, // Side
            materialGold, // Top (Cara?)
            materialGold  // Bottom (Cruz?)
        ];

        this.coin = new THREE.Mesh(geometry, materials);
        this.coin.position.copy(position);
        
        // Vertical orientation (standing on edge)
        // Default is Y-aligned. To stand on edge, rotate 90 deg around X or Z.
        // Let's rotate around Z so it stands on the X-Y plane.
        this.coin.rotation.y = Math.PI / 2;
        
        this.coin.castShadow = true;
        this.coin.receiveShadow = true;

        this.scene.add(this.coin);
        this.startPosition.copy(position);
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
