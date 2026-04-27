import * as THREE from 'three';

export interface BartenderBones {
    upperArmR?: THREE.Object3D;
    lowerArmR?: THREE.Object3D;
    handR?: THREE.Object3D;
    upperArmL?: THREE.Object3D;
    lowerArmL?: THREE.Object3D;
    handL?: THREE.Object3D;
    spine?: THREE.Object3D;
    neck?: THREE.Object3D;
    head?: THREE.Object3D;
}

export class BartenderManager {
    private group: THREE.Group | null = null;
    private bones: BartenderBones = {};
    private mode: 'idle' | 'cleaning' | 'watching' | 'levitating' = 'idle';
    private initialX: number | null = null;
    private initialY: number | null = null;
    private initialZ: number | null = null;
    private elapsed = 0;
    public isEditing = false;
    private overridePosition: THREE.Vector3 | null = null;

    // Transition state
    private transitionAlpha = 1;
    private transitionDuration = 0.8;
    private prevRotations: Record<string, THREE.Quaternion> = {};
    private prevPosition = new THREE.Vector3();

    constructor() {}

    public init(textureLoader: THREE.TextureLoader) {
        this.group = new THREE.Group();
        this.group.name = 'ProgrammaticBartender';
        
        this.createDetailedBartender(textureLoader);
        this.cacheBones();
        
        return this.group;
    }

    private createDetailedBartender(textureLoader: THREE.TextureLoader) {
        if (!this.group) return;

        // Full Body Material mapped with the texture
        const charMap = textureLoader.load('/assets/eyes_texture_v3.png');
        charMap.colorSpace = THREE.SRGBColorSpace;
        
        const charMat = new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            map: charMap,
            emissive: 0xff0000,
            emissiveIntensity: 3.5,
            emissiveMap: charMap,
            roughness: 0.9, 
            metalness: 0.1,
            flatShading: true // LOW POLY VIBE
        });

        // 1. Root (Hips/Spine)
        const spine = new THREE.Group();
        spine.name = 'spine';
        spine.position.y = 0.8; 
        this.group.add(spine);

        // 2. Torso - Blocky tapering
        // Hips (Box)
        const hips = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.15), charMat);
        hips.position.y = 0.1;
        spine.add(hips);

        // Waist/Abdomen (Square taper)
        const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.3, 4), charMat);
        waist.rotation.y = Math.PI / 4; 
        waist.scale.set(1.5, 1, 1.2); // Rectangular 
        waist.position.y = 0.35;
        spine.add(waist);

        // Chest (V-Shape box)
        const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.45, 4), charMat);
        chest.rotation.y = Math.PI / 4;
        chest.scale.set(1.8, 1, 1.2); 
        chest.position.y = 0.7;
        spine.add(chest);

        // 3. Neck & Head
        const neck = new THREE.Group();
        neck.name = 'neck';
        neck.position.y = 0.95;
        spine.add(neck);

        const neckMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.1), charMat);
        neckMesh.position.y = 0.07;
        neck.add(neckMesh);

        // Head - Low poly look (Icosahedron, NOT a cube)
        const headGroup = new THREE.Group();
        headGroup.name = 'head';
        headGroup.position.y = 0.2;
        neck.add(headGroup);

        const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), charMat);
        skull.scale.set(1, 1.3, 1); // Oval head shape
        skull.position.y = 0.12;
        headGroup.add(skull);

        // 4. Arms (With shoulder pivots)
        const createArm = (isLeft: boolean) => {
            const side = isLeft ? -1 : 1;
            const armRoot = new THREE.Group();
            armRoot.name = isLeft ? 'upperarm_l' : 'upperarm_r';
            armRoot.position.set(side * 0.35, 0.85, 0); 
            spine.add(armRoot);

            // Shoulder box
            const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), charMat);
            armRoot.add(shoulder);

            // Upper Arm
            const uArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.45, 4), charMat);
            uArmMesh.rotation.y = Math.PI / 4;
            uArmMesh.scale.set(1.5, 1, 1.5);
            uArmMesh.position.y = -0.22;
            armRoot.add(uArmMesh);

            // Lower Arm
            const lArmRoot = new THREE.Group();
            lArmRoot.name = isLeft ? 'lowerarm_l' : 'lowerarm_r';
            lArmRoot.position.y = -0.45;
            armRoot.add(lArmRoot);

            // Elbow box
            const elbow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), charMat);
            lArmRoot.add(elbow);

            const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.45, 4), charMat);
            lArmMesh.rotation.y = Math.PI / 4;
            lArmMesh.scale.set(1.5, 1, 1.5);
            lArmMesh.position.y = -0.22;
            lArmRoot.add(lArmMesh);

            // Hand
            const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), charMat);
            hand.name = isLeft ? 'hand_l' : 'hand_r';
            hand.position.y = -0.48;
            lArmRoot.add(hand);
        };

        createArm(true);
        createArm(false);

        // Enable Shadows
        this.group.traverse(c => {
            if ((c as THREE.Mesh).isMesh) {
                c.castShadow = true;
                c.receiveShadow = true;
            }
        });
    }

    private cacheBones() {
        if (!this.group) return;
        this.bones = {};
        
        this.group.traverse(c => {
            const name = c.name.toLowerCase();
            if (name === 'spine') this.bones.spine = c;
            if (name === 'neck') this.bones.neck = c;
            if (name === 'head') this.bones.head = c;
            if (name === 'upperarm_l') this.bones.upperArmL = c;
            if (name === 'lowerarm_l') this.bones.lowerArmL = c;
            if (name === 'hand_l') this.bones.handL = c;
            if (name === 'upperarm_r') this.bones.upperArmR = c;
            if (name === 'lowerarm_r') this.bones.lowerArmR = c;
            if (name === 'hand_r') this.bones.handR = c;
        });
    }

    public setMode(mode: 'idle' | 'cleaning' | 'watching' | 'levitating') {
        if (this.mode === mode) return;
        
        // Take snapshot before switching
        this.snapshotState();

        this.mode = mode;
        // Reset position logic for non-levitating modes is now handled during transition interpolation
    }

    public setOverridePosition(pos: THREE.Vector3 | null) {
        // Check equality to avoid redundant snapshots
        if (!this.overridePosition && !pos) return;
        if (this.overridePosition && pos && this.overridePosition.equals(pos)) return;

        this.snapshotState();
        this.overridePosition = pos ? pos.clone() : null;
    }

    private snapshotState() {
        if (this.group) {
            this.prevPosition.copy(this.group.position);
        }
        Object.entries(this.bones).forEach(([name, bone]) => {
            if (bone) {
                if (!this.prevRotations[name]) this.prevRotations[name] = new THREE.Quaternion();
                this.prevRotations[name].copy(bone.quaternion);
            }
        });
        this.transitionAlpha = 0;
    }

    public update(delta: number) {
        this.elapsed += delta;
        
        // Store initial position on first update
        if (this.initialY === null && this.group) {
            this.initialX = this.group.position.x;
            this.initialY = this.group.position.y;
            this.initialZ = this.group.position.z;
        }

        // 1. Calculate TARGET state (procedural logic updates bones directly)
        if (this.mode === 'idle') this.updateIdleProcedural();
        else if (this.mode === 'cleaning') this.updateCleaningProcedural();
        else if (this.mode === 'watching') this.updateWatchingProcedural();
        else if (this.mode === 'levitating') this.updateLevitatingProcedural();

        // If not levitating, the procedural logic might not touch group position, 
        // but we need to ensure it moves back to initial if coming FROM levitating.
        if (this.mode !== 'levitating' && this.group && this.initialX !== null) {
            // Target is initial position
            // We don't set it immediately to allow interpolation below
        }

        // 2. Handle Interpolation
        if (this.transitionAlpha < 1) {
            this.transitionAlpha += delta / this.transitionDuration;
            if (this.transitionAlpha > 1) this.transitionAlpha = 1;

            const alpha = THREE.MathUtils.smoothstep(this.transitionAlpha, 0, 1);

            // Interpolate Group Position
            if (this.group && this.initialX !== null && !this.isEditing) {
                const targetPos = new THREE.Vector3();
                
                if (this.overridePosition) {
                    targetPos.copy(this.overridePosition);
                } else if (this.mode === 'levitating') {
                    // Match the LATEST offsets from updateLevitatingProcedural
                    targetPos.set(
                        this.initialX + 0.8,
                        this.initialY! + 0.8 + Math.sin(this.elapsed * 1.2) * 0.15,
                        this.initialZ! + 0.8
                    );
                } else {
                    targetPos.set(this.initialX, this.initialY!, this.initialZ!);
                }
                this.group.position.lerpVectors(this.prevPosition, targetPos, alpha);
            }

            // Interpolate Bone Rotations
            Object.entries(this.bones).forEach(([name, bone]) => {
                const prevQ = this.prevRotations[name];
                if (bone && prevQ) {
                    const targetQ = bone.quaternion.clone();
                    bone.quaternion.copy(prevQ).slerp(targetQ, alpha);
                }
            });
        }
    }
    // animacion de 
    private updateIdleProcedural() {
        const time = this.elapsed;
        const b = this.bones;

        Object.values(b).forEach(bone => bone?.rotation.set(0, 0, 0));

        if (b.spine) {
            b.spine.rotation.x = Math.sin(time * 0.8) * 0.04 + 0.2;
            b.spine.rotation.y = Math.cos(time * 0.5) * 0.02;
        }

        if (b.upperArmL) b.upperArmL.rotation.z = -0.15 + Math.sin(time * 0.8) * 0.05;
        if (b.lowerArmL) b.lowerArmL.rotation.x = -0.4;

        if (b.upperArmR) b.upperArmR.rotation.z = 0.15 - Math.sin(time * 0.8) * 0.05;
        if (b.lowerArmR) b.lowerArmR.rotation.x = -0.4;

        if (b.head) {
            b.head.rotation.y = Math.sin(time * 0.4) * 0.2;
            b.head.rotation.x = Math.cos(time * 0.3) * 0.1;
        }
    }

    private updateCleaningProcedural() {
        const time = this.elapsed;
        const b = this.bones;

        Object.values(b).forEach(bone => bone?.rotation.set(0, 0, 0));

        if (b.spine) {
            b.spine.rotation.x = 0.5; // Lean heavily over the bar
        }

        const scrub = Math.sin(time * 5) * 0.65;
        if (b.upperArmR) {
            b.upperArmR.rotation.set(-0.7, scrub, 0.2); 
        }
        if (b.lowerArmR) {
            b.lowerArmR.rotation.x = -1.5;
        }

        if (b.upperArmL) {
            b.upperArmL.rotation.x = -0.5;
            b.upperArmL.rotation.z = -0.3;
        }
        if (b.lowerArmL) {
            b.lowerArmL.rotation.x = -1.1;
        }

        if (b.head) {
            b.head.rotation.x = 0.5; 
            b.head.rotation.y = scrub * 0.2;
        }
    }

    private updateWatchingProcedural() {
        const time = this.elapsed;
        const b = this.bones;

        Object.values(b).forEach(bone => bone?.rotation.set(0, 0, 0));

        if (b.spine) {
            // Target angle is approx -1.37 rad to face (2.1, -1.0) from (3.1, -1.2)
            b.spine.rotation.y = -1.4; 
            b.spine.rotation.x = 0.15 + Math.sin(time * 0.8) * 0.01; 
        }

        // LEFT ARM: Reach the bar
        if (b.upperArmL) b.upperArmL.rotation.set(-0.5, 0, -0.2);
        if (b.lowerArmL) b.lowerArmL.rotation.x = -0.4;

        // RIGHT ARM: Raised and pointing forward (Swapped because of user's perspective)
        if (b.upperArmR) b.upperArmR.rotation.set(-1.0, -0.2, 0.2); 
        if (b.lowerArmR) b.lowerArmR.rotation.x = 1.1; // Bend up to point forward

        if (b.head) {
            b.head.rotation.x = 0.4;
            b.head.rotation.y = Math.sin(time * 1.5) * 0.03; 
        }
    }

    private updateLevitatingProcedural() {
        const time = this.elapsed;
        const b = this.bones;

        Object.values(b).forEach(bone => bone?.rotation.set(0, 0, 0));

        if (this.group && this.initialX !== null && this.initialY !== null && this.initialZ !== null && !this.isEditing) {
            // Further forward in Z to clear the wall completely
            // If we have an override position, we skip the levitating position logic to avoid fighting
            if (!this.overridePosition) {
                this.group.position.x = this.initialX + 0.8; 
                this.group.position.y = this.initialY + 0.8 + Math.sin(time * 1.2) * 0.15;
                this.group.position.z = this.initialZ + 0.8; // Moved even more forward (was 0.5)
            }
        }

        if (b.spine) {
            // Lying on back (horizontal)
            b.spine.rotation.x = -Math.PI / 2.1; 
            b.spine.rotation.y = Math.sin(time * 0.5) * 0.15; // Slow rotate
            b.spine.rotation.z = Math.cos(time * 0.3) * 0.05; // Gentle tilt
        }

        // Floating relaxed arms
        if (b.upperArmL) b.upperArmL.rotation.set(0.5, 0, -1.1 + Math.sin(time * 0.7) * 0.1);
        if (b.lowerArmL) b.lowerArmL.rotation.x = -0.6;

        if (b.upperArmR) b.upperArmR.rotation.set(0.5, 0, 1.1 - Math.sin(time * 0.7) * 0.1);
        if (b.lowerArmR) b.lowerArmR.rotation.x = -0.6;

        if (b.head) {
            b.head.rotation.x = -0.3; // Looking "up" relative to body
            b.head.rotation.z = Math.sin(time * 0.4) * 0.08;
        }
    }

    public getGroup() { return this.group; }

    public move(axis: 'x' | 'y' | 'z', amount: number) {
        if (!this.group) return;
        this.group.position[axis] += amount;
        
        // Update initial values so procedural logic uses the new base
        if (this.initialY !== null) {
            if (axis === 'x') this.initialX! += amount;
            if (axis === 'y') this.initialY! += amount;
            if (axis === 'z') this.initialZ! += amount;
        }
    }

    public rotate(amount: number) {
        if (!this.group) return;
        this.group.rotation.y += amount;
    }

    public getStats() {
        if (!this.group) return { position: new THREE.Vector3(), rotation: new THREE.Euler() };
        return {
            position: this.group.position.clone(),
            rotation: this.group.rotation.clone()
        };
    }
}
