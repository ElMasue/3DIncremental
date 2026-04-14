import * as THREE from 'three';

export class PropManager {
    private scene: THREE.Scene;
    private props: THREE.Object3D[] = [];

    constructor(scene: THREE.Scene) {
        this.scene = scene;
    }

    public addCoin(position: THREE.Vector3) {
        const geometry = new THREE.CylinderGeometry(0.08, 0.08, 0.015, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffd700, // Gold
            metalness: 1.0,
            roughness: 0.1,
            envMapIntensity: 1.0
        });

        const coin = new THREE.Mesh(geometry, material);
        coin.position.copy(position);
        coin.rotation.x = Math.PI / 2; // Lay flat
        coin.castShadow = true;
        coin.receiveShadow = true;

        this.scene.add(coin);
        this.props.push(coin);
        return coin;
    }

    public clearProps() {
        this.props.forEach(p => this.scene.remove(p));
        this.props = [];
    }
}
