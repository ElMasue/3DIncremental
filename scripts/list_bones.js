import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

const loader = new FBXLoader();
loader.load('d:/PolnazoPolnilloPolno/public/assets/LowPoly_RiggedHuman.fbx', (fbx) => {
    console.log('Bones found:');
    fbx.traverse(node => {
        if (node.isBone) {
            console.log(` - ${node.name}`);
        }
    });
    process.exit(0);
}, undefined, (e) => {
    console.error(e);
    process.exit(1);
});
