import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CameraManager {
    public camera: THREE.PerspectiveCamera;
    public controls: OrbitControls;

    constructor(canvas: HTMLCanvasElement) {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(5, 5, 5);

        this.controls = new OrbitControls(this.camera, canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 1;
        this.controls.maxDistance = 50;
        this.controls.maxPolarAngle = Math.PI / 2;
    }

    public update() {
        this.controls.update();
    }

    public onResize(width: number, height: number) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    public setPosition(x: number, y: number, z: number) {
        this.camera.position.set(x, y, z);
    }

    public lookAt(vector: THREE.Vector3) {
        this.camera.lookAt(vector);
        this.controls.target.copy(vector);
    }

    public setMode(mode: 'studio' | 'game', position?: THREE.Vector3, target?: THREE.Vector3) {
        if (mode === 'game' && position && target) {
            this.controls.enabled = false;
            this.camera.position.copy(position);
            this.controls.target.copy(target);
            this.camera.lookAt(target);
        } else {
            this.controls.enabled = true;
        }
    }

    public getCameraStats() {
        return {
            position: this.camera.position.clone(),
            target: this.controls.target.clone()
        };
    }
}
