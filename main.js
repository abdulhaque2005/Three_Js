import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';

const manager = new THREE.LoadingManager();
manager.onLoad = () => {
    const loader = document.getElementById('loader');
    gsap.to(loader, { opacity: 0, duration: 1, onComplete: () => loader.style.display = 'none' });
    initSceneAnimations();
};
manager.onProgress = (url, loaded, total) => {
    document.querySelector('.progress-bar').style.width = (loaded / total * 100) + '%';
};

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0015);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 40);

const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg'),
    antialias: false, 
    powerPreference: "high-performance"
});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ReinhardToneMapping;

const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);

bloomPass.threshold = 0;
bloomPass.strength = 1.2; 
bloomPass.radius = 0.5;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);


const gridHelper = new THREE.GridHelper(200, 50, 0xbd00ff, 0xbd00ff);
gridHelper.position.y = -20;
scene.add(gridHelper);

let textMesh;
const fontLoader = new FontLoader(manager);
fontLoader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', (font) => {
    const geometry = new TextGeometry('ABDUL', {
        font: font,
        size: 6,
        height: 0.5,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelOffset: 0,
        bevelSegments: 5
    });
    geometry.center();

    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x00ff88,
        emissiveIntensity: 2,
        roughness: 0.4,
        metalness: 0.8
    });

    textMesh = new THREE.Mesh(geometry, material);
    scene.add(textMesh);
});

const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 150;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.2,
    color: 0xbd00ff, 
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});
const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

const geo1 = new THREE.IcosahedronGeometry(4, 0);
const mat1 = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.1,
    metalness: 1,
    emissive: 0xbd00ff,
    emissiveIntensity: 0.5,
    wireframe: true
});
const shape1 = new THREE.Mesh(geo1, mat1);
shape1.position.set(30, 5, -20);
scene.add(shape1);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);
const light1 = new THREE.PointLight(0x00ff88, 2, 50);
const light2 = new THREE.PointLight(0xbd00ff, 2, 50);
scene.add(light1, light2);


let scrollY = 0;
let mouseX = 0;
let mouseY = 0;
const sections = document.querySelectorAll('.content-box');

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;

    sections.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.75) {
            sec.classList.add('visible');
        }
    });
});

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});


function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    light1.position.set(
        Math.sin(time) * 20,
        Math.cos(time * 0.5) * 20,
        Math.sin(time * 0.3) * 20
    );
    light2.position.set(
        Math.cos(time * 0.8) * 20,
        Math.sin(time * 0.2) * 20,
        Math.cos(time) * 20 + 20
    );

    particles.rotation.y = -time * 0.1;
    particles.position.z = (time * 2) % 20; 

    if (textMesh) {
        textMesh.rotation.x = mouseY * 0.2;
        textMesh.rotation.y = mouseX * 0.2 + (scrollY * 0.002); 

        textMesh.material.emissiveIntensity = 2 + Math.sin(time * 3) * 0.5;
    }

    const targetZ = 40 - (scrollY * 0.05);
    camera.position.z += (targetZ - camera.position.z) * 0.05; 

    shape1.rotation.x += 0.01;
    shape1.rotation.y += 0.01;

    composer.render();
}

function initSceneAnimations() {
    if (textMesh) {
        gsap.from(textMesh.scale, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'back.out(1.7)' });
    }
    animate();
}
