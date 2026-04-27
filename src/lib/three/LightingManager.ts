import * as THREE from 'three';

export class LightingManager {
    private ambientLight: THREE.AmbientLight;
    private mainLight: THREE.DirectionalLight;
    private backLight: THREE.DirectionalLight;
    private internalLight: THREE.PointLight;
    private redLight: THREE.PointLight;

    constructor(scene: THREE.Scene) {
        // Global ambient illumination
        this.ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
        scene.add(this.ambientLight);

        // Main key light (Studio style)
        this.mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
        this.mainLight.position.set(5, 10, 10);
        this.mainLight.castShadow = true;
        scene.add(this.mainLight);

        // Rim/Back light for definition
        this.backLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.backLight.position.set(-5, 5, -5);
        scene.add(this.backLight);

        // Internal "Warm" light for the bar area
        this.internalLight = new THREE.PointLight(0xffccaa, 2.5, 15);
        this.internalLight.position.set(0, 2, 0);
        scene.add(this.internalLight);

        // Special red light for dark mode (initially off)
        this.redLight = new THREE.PointLight(0xff4422, 0, 20);
        this.redLight.position.set(2, 3, 2);
        scene.add(this.redLight);
    }

    public setMode(mode: 'studio' | 'dark', renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
        if (mode === 'studio') {
            scene.background = new THREE.Color(0x222222);
            renderer.setClearColor(0x1a1a1a);
            renderer.toneMappingExposure = 1.0;
            
            this.ambientLight.intensity = 1.2;
            this.ambientLight.color.set(0xffffff);
            
            this.mainLight.intensity = 1.5;
            this.backLight.intensity = 0.8;
            this.internalLight.intensity = 2.5;
            this.redLight.intensity = 0;
        } else {
            scene.background = new THREE.Color(0x020000); 
            renderer.setClearColor(0x020000);
            renderer.toneMappingExposure = 0.75; 
            
            this.ambientLight.intensity = 0.12;
            this.ambientLight.color.set(0x440000); 
            
            this.mainLight.intensity = 0.15;
            this.backLight.intensity = 0.08;
            this.internalLight.intensity = 1.2;
            this.internalLight.color.set(0xff3300); 
            
            this.redLight.intensity = 4.0;
            this.redLight.position.set(0, 3, 2);
            this.redLight.color.set(0xff1100);
        }
    }
}
