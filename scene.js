// ======================================
// IMPORT THREE.JS
// ======================================

import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js';

// ======================================
// SCENE
// ======================================

const scene = new THREE.Scene();

scene.background =
new THREE.Color(0x111111);

// ======================================
// CAMERA
// ======================================

const camera =
new THREE.PerspectiveCamera(

    75,

    1,

    0.1,

    1000
);

camera.position.set(4,4,6);

camera.lookAt(0,0,0);

// ======================================
// RENDERER
// ======================================

const renderer =
new THREE.WebGLRenderer({

    antialias:true
});

renderer.setSize(

    420,
    420
);

document
.getElementById(
    'threeContainer'
)
.appendChild(
    renderer.domElement
);

// ======================================
// LIGHTS
// ======================================

const light =
new THREE.PointLight(

    0xffffff,
    2
);

light.position.set(
    5,
    5,
    5
);

scene.add(light);

scene.add(

    new THREE.AmbientLight(

        0xffffff,
        0.5
    )
);

// ======================================
// ANTENNA ARRAY
// ======================================

const antennaGeometry =
new THREE.SphereGeometry(

    0.12,
    32,
    32
);

const antennaMaterial =
new THREE.MeshStandardMaterial({

    color:0x00ffcc
});

const positions = [

    [0,0],
    [0,0.5],
    [0.5,0],
    [0.5,0.5]
];

positions.forEach(pos => {

    const antenna =
    new THREE.Mesh(

        antennaGeometry,
        antennaMaterial
    );

    antenna.position.set(

        pos[0],
        0,
        pos[1]
    );

    scene.add(
        antenna
    );
});

// ======================================
// JAMMER
// ======================================

const jammerGeometry =
new THREE.SphereGeometry(

    0.18,
    32,
    32
);

const jammerMaterial =
new THREE.MeshStandardMaterial({

    color:0xff3333
});

const jammer =
new THREE.Mesh(

    jammerGeometry,
    jammerMaterial
);

scene.add(
    jammer
);

// ======================================
// DIRECTION LINE
// ======================================

let line;

// ======================================
// UPDATE JAMMER
// ======================================

window.updateJammer3D =
function(angle){

    const rad =
    angle * Math.PI / 180;

    const radius = 3;

    const x =
    radius * Math.cos(rad);

    const z =
    radius * Math.sin(rad);

    jammer.position.set(

        x,
        0,
        z
    );

    // ----------------------------------
    // REMOVE OLD LINE
    // ----------------------------------

    if(line){

        scene.remove(line);
    }

    // ----------------------------------
    // CREATE NEW LINE
    // ----------------------------------

    const points = [];

    points.push(

        new THREE.Vector3(

            0.25,
            0,
            0.25
        )
    );

    points.push(

        new THREE.Vector3(

            x,
            0,
            z
        )
    );

    const geometry =
    new THREE.BufferGeometry()
    .setFromPoints(points);

    const material =
    new THREE.LineBasicMaterial({

        color:0xffff00
    });

    line =
    new THREE.Line(

        geometry,
        material
    );

    scene.add(line);
};

// ======================================
// ANIMATION
// ======================================

function animate(){

    requestAnimationFrame(
        animate
    );

    

    renderer.render(
        scene,
        camera
    );
}

animate();