import * as THREE from 'three';

export class TextureManager {
    private textureLoader: THREE.TextureLoader;
    private basePath = '/assets/bar/textures/';
    private textureCache = new Map<string, THREE.Texture>();
    private materialCache = new Map<string, THREE.MeshStandardMaterial>();

    constructor() {
        this.textureLoader = new THREE.TextureLoader();
        THREE.Cache.enabled = true;
    }

    public getBasePath() {
        return this.basePath;
    }

    /**
     * Helper to load textures with correct color space and caching.
     */
    private load(file: string, isColor: boolean = true): THREE.Texture {
        const path = `${this.basePath}${file}`;
        if (this.textureCache.has(path)) {
            return this.textureCache.get(path)!;
        }

        const tex = this.textureLoader.load(path);
        if (isColor) {
            tex.colorSpace = THREE.SRGBColorSpace;
        }
        this.textureCache.set(path, tex);
        return tex;
    }

    /**
     * Gets a cached material or creates and setups a new one.
     */
    private getSharedMaterial(type: string, setupFn: (m: THREE.MeshStandardMaterial) => void): THREE.MeshStandardMaterial {
        if (this.materialCache.has(type)) {
            return this.materialCache.get(type)!;
        }

        const m = new THREE.MeshStandardMaterial();
        m.name = `Shared_${type}`;
        setupFn(m);
        this.materialCache.set(type, m);
        return m;
    }

    /**
     * Applies specific textures and PBR properties to bar model meshes.
     * Uses mesh naming conventions to determine look, but reuses materials.
     */
    public applyBarTextures(mesh: THREE.Mesh) {
        const lowerName = mesh.name.toLowerCase();
        const oldMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const lowerMat = (oldMat?.name || "").toLowerCase();

        let sharedMaterial: THREE.MeshStandardMaterial;

        // 1. Room / Walls
        if (lowerName.includes('room') || lowerName.includes('base_room')) {
            sharedMaterial = this.getSharedMaterial('room', (m) => {
                m.map = this.load('Plaster002_4K_Color.png');
                m.roughnessMap = this.load('Plaster002_4K_Roughness.png', false);
                [m.map, m.roughnessMap].forEach(t => {
                    if (t) {
                        t.wrapS = t.wrapT = THREE.RepeatWrapping;
                        t.repeat.set(3, 3);
                    }
                });
                m.color.set(0xffffff);
                m.side = THREE.DoubleSide;
            });
        } 
        // 2. Floor
        else if (lowerName === 'piso' || lowerName === 'plane003' || lowerName.includes('floor')) {
            sharedMaterial = this.getSharedMaterial('floor', (m) => {
                m.map = this.load('Tiles074_2K_Color.png');
                m.roughnessMap = this.load('Tiles074_2K_Roughness.png', false);
                [m.map, m.roughnessMap].forEach(t => {
                    if (t) {
                        t.wrapS = t.wrapT = THREE.RepeatWrapping;
                        t.repeat.set(4, 4);
                    }
                });
                m.color.set(0xffffff);
            });
        }
        // 3. Emissive (Lamps, etc.)
        else if (lowerName.includes('circle') || lowerMat.includes('lamp') || lowerName.includes('cylinder.006')) {
            sharedMaterial = this.getSharedMaterial('emissive', (m) => {
                const em = this.load('Emissive_texture.png');
                m.map = em;
                m.emissiveMap = em;
                m.emissive.set(0xffffff);
                m.emissiveIntensity = 2.0;
                m.color.set(0xffffff);
            });
        }
        // 4. Stools / Seats / General Cylinders (Cloth)
        else if (lowerName.includes('seat') || lowerName.includes('sillon') || lowerName.includes('stool') || 
                (lowerName.includes('cylinder') && !lowerName.includes('bottle') && !lowerName.includes('glass') && !lowerName.includes('vaso'))) {
            sharedMaterial = this.getSharedMaterial('cloth', (m) => {
                m.map = this.load('Fabric019_2K_Color.png');
                m.roughnessMap = this.load('Fabric019_2K_Roughness.png', false);
                m.color.set(0xffffff);
                m.roughness = 1.0;
            });
        }
        // 5. Glassware (Bottles, glasses)
        else if (lowerName.includes('bottle') || lowerName.includes('glass') || lowerName.includes('vaso') || lowerMat.includes('glass')) {
            sharedMaterial = this.getSharedMaterial('glass', (m) => {
                m.map = this.load('Atlas1_baseColor.png');
                m.roughnessMap = this.load('Atlas1_roughness.png', false);
                m.transparent = true;
                m.opacity = 0.6;
                m.metalness = 0.2;
                m.roughness = 0.1;
            });
        }
        // 6. Atlas 1 Elements
        else if (lowerName.includes('plane') || lowerMat.includes('atlas1')) {
            sharedMaterial = this.getSharedMaterial('atlas1', (m) => {
                m.map = this.load('Atlas1_baseColor.png');
                m.roughnessMap = this.load('Atlas1_roughness.png', false);
                m.color.set(0xffffff);
            });
        }
        // 7. Metal Elements (Fridge, Doors)
        else if (lowerName.includes('fridge') || lowerName.includes('refrige') || lowerName.includes('door') || lowerName.includes('metal')) {
            sharedMaterial = this.getSharedMaterial('metal', (m) => {
                m.metalnessMap = this.load('Metal033_2K_Metalness.png', false);
                m.roughnessMap = this.load('Metal033_2K_Roughness.png', false);
                m.metalness = 1.0;
                m.roughness = 1.0;
                m.color.set(0xffffff);
            });
        }
        // 8. Default Atlas Base
        else {
            sharedMaterial = this.getSharedMaterial('default_atlas', (m) => {
                m.map = this.load('AtlasBase_BaseColor.png');
                m.roughnessMap = this.load('AtlasBase_Roughness.png', false);
                m.color.set(0xffffff);
                m.metalness = 0.0;
                m.roughness = 0.8;
            });
        }
        
        mesh.material = sharedMaterial;
    }

    public getLoader() {
        return this.textureLoader;
    }
}
