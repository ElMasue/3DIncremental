import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { CameraManager } from './CameraManager';
import { LightingManager } from './LightingManager';
import { BartenderManager } from './BartenderManager';
import { TextureManager } from './TextureManager';

import { CoinFlipManager } from './CoinFlipManager';
import { type CoinResult } from '../logic/coinFlip';


export class SceneManager {
    private scene: THREE.Scene;
    private renderer: THREE.WebGLRenderer;
    private cameraManager: CameraManager;
    private lightingManager: LightingManager;
    private bartenderManager: BartenderManager;
    private textureManager: TextureManager;

    private coinFlipManager: CoinFlipManager;
    private fbxLoader: FBXLoader;

    private animationId: number | null = null;
    private models: THREE.Group[] = [];

    private clock = new THREE.Clock();

    constructor(canvas: HTMLCanvasElement) {
        this.scene = new THREE.Scene();
        (window as any).debugScene = this.scene;
        this.scene.background = new THREE.Color(0xffffff);

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.5;
        this.renderer.setClearColor(0xefefef);

        this.cameraManager = new CameraManager(canvas);
        this.cameraManager.camera.position.set(10, 10, 20);

        this.fbxLoader = new FBXLoader();

        this.lightingManager = new LightingManager(this.scene);
        this.textureManager = new TextureManager();
        this.bartenderManager = new BartenderManager();

        this.coinFlipManager = new CoinFlipManager(this.scene);

        this.coinFlipManager.init(new THREE.Vector3(2.1, 0.58, -1.0));

        this.animate();
    }

    public setLightingMode(mode: 'studio' | 'dark') {
        this.lightingManager.setMode(mode, this.renderer, this.scene);
    }

    public setBartenderMode(mode: 'idle' | 'cleaning' | 'watching' | 'levitating') {
        this.bartenderManager.setMode(mode);
    }

    public async loadModel(path: string, position: THREE.Vector3 = new THREE.Vector3(0, 0, 0), targetSize: number = 3) {
        const isHuman = path.toLowerCase().includes('human') || path === 'ProgrammaticBartender';
        
        if (isHuman) {
            const bartenderGroup = this.bartenderManager.init(this.textureManager.getLoader());
            this.fitModelToScene(bartenderGroup, position, targetSize);
            this.scene.add(bartenderGroup);
            this.models.push(bartenderGroup);
            return bartenderGroup;
        }

        let resourcePath = path.substring(0, path.lastIndexOf('/') + 1); 
        if (path.includes('Bar')) {
            resourcePath = this.textureManager.getBasePath();
        }
        this.fbxLoader.setResourcePath(resourcePath);
        this.fbxLoader.setPath('');

        return new Promise<THREE.Group>((resolve, reject) => {
            this.fbxLoader.load(
                path,
                (fbx) => {
                    fbx.traverse((child) => {
                        if ((child as THREE.Mesh).isMesh) {
                            const mesh = child as THREE.Mesh;
                            mesh.castShadow = true;
                            mesh.receiveShadow = true;
                            
                            if (path.includes('Bar') && mesh.material) {
                                this.textureManager.applyBarTextures(mesh);
                            }
                        }
                    });

                    this.fitModelToScene(fbx, position, targetSize);
                    this.scene.add(fbx);
                    this.models.push(fbx);
                    resolve(fbx);
                },
                (xhr) => { /* console.log((xhr.loaded / xhr.total) * 100 + '% loaded') */ },
                (error) => {
                    console.error('An error happened', error);
                    reject(error);
                }
            );
        });
    }



    private fitModelToScene(fbx: THREE.Group, position: THREE.Vector3, targetSize: number) {
        const box = new THREE.Box3().setFromObject(fbx);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = targetSize / maxDim;
        fbx.scale.setScalar(scale);

        const newBox = new THREE.Box3().setFromObject(fbx);
        const center = newBox.getCenter(new THREE.Vector3());
        fbx.position.x += (position.x - center.x);
        fbx.position.y += (position.y - newBox.min.y);
        fbx.position.z += (position.z - center.z);
    }

    private animate = () => {
        this.animationId = requestAnimationFrame(this.animate);
        const delta = this.clock.getDelta();

        this.cameraManager.update();
        this.bartenderManager.update(delta);
        this.coinFlipManager.update(delta);


        this.renderer.render(this.scene, this.cameraManager.camera);
    };

    public onResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        this.cameraManager.onResize(width, height);
        this.renderer.setSize(width, height);
    }

    public dispose() {
        if (this.animationId !== null) cancelAnimationFrame(this.animationId);
        this.renderer.dispose();
    }

    public getCameraManager() { return this.cameraManager; }

    public playFlipAnimation(result: CoinResult, speedMultiplier: number = 1.0) {
        if (this.coinFlipManager.getIsAnimating()) return;
        this.coinFlipManager.startFlip(result, speedMultiplier);
    }

    public setAppMode(mode: 'studio' | 'game', position?: THREE.Vector3, target?: THREE.Vector3) {
        this.cameraManager.setMode(mode, position, target);
        // Ensure gizmos are hidden when leaving studio mode
        if (mode === 'game') {
            this.setBartenderEditing(false);
        }
    }

    public setBartenderEditing(enabled: boolean) {
        this.bartenderManager.isEditing = enabled;
    }

    public moveBartender(axis: 'x' | 'y' | 'z', amount: number) {
        this.bartenderManager.move(axis, amount);
    }

    public rotateBartender(amount: number) {
        this.bartenderManager.rotate(amount);
    }

    public setBartenderOverridePosition(pos: THREE.Vector3 | null) {
        this.bartenderManager.setOverridePosition(pos);
    }

    public getBartenderStats() {
        return this.bartenderManager.getStats();
    }

    /**
     * Handles clicks on the canvas and checks for intersections with key objects
     */
    public onPointerDown(clientX: number, clientY: number, callback?: (target: string) => void) {
        const mouse = new THREE.Vector2();
        mouse.x = (clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(clientY / window.innerHeight) * 2 + 1;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.cameraManager.camera);

        const bartenderGroup = this.bartenderManager.getGroup();
        if (bartenderGroup) {
            const intersects = raycaster.intersectObject(bartenderGroup, true);
            if (intersects.length > 0) {
                if (callback) callback('bartender');
                return true;
            }
        }

        return false;
    }
}
