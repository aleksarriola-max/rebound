/* Live 3D skin tile (three.js), from blender/tile.py. Tinted by today's curve value; drag to turn. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { freeAll } from './webgl.js';

const TONES = { light: [new THREE.Color(0.70, 0.45, 0.36), new THREE.Color(0.80, 0.16, 0.12)], medium: [new THREE.Color(0.15, 0.075, 0.045), new THREE.Color(0.34, 0.06, 0.04)], deep: [new THREE.Color(0.052, 0.028, 0.018), new THREE.Color(0.085, 0.02, 0.03)] };

export async function createTile(host, { reduced = false, tone = 'medium' } = {}) {
  const [CALM, WARM] = TONES[tone] || TONES.medium;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff1e6, 1.8); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x66d9e8, 1.4); rim.position.set(3, 3, -4); scene.add(rim);
  let gltf;
  try { gltf = await new GLTFLoader().loadAsync('/3d/tile.glb'); } catch (e) { freeAll(scene, renderer, pmrem); throw e; }
  const tile = gltf.scene; scene.add(tile);
  const surf = [];
  tile.traverse(o => { if (o.isMesh && o.material && o.material.name === 'tile_surface') { o.material = o.material.clone(); surf.push(o.material); } });
  const cam = new THREE.PerspectiveCamera(32, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 50);
  cam.position.set(3.4, 3.0, 4.4); cam.lookAt(0, -0.3, 0);
  let target = 0, yaw = 0, want = 0.5, drag = null, raf = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: want }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (drag) want = drag.y + (e.clientX - drag.x) / 120; });
  const stop = () => { drag = null; };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop); el.addEventListener('lostpointercapture', stop);
  const t0 = performance.now();
  const loop = now => {
    if (!drag && !reduced) want += 0.004;
    yaw += (want - yaw) * (reduced ? 1 : 0.1);
    tile.rotation.y = yaw;
    if (!reduced) tile.position.y = Math.sin((now - t0) / 900) * 0.04;
    for (const m of surf) { m.color.lerpColors(CALM, WARM, target); m.emissiveIntensity = target * 1.6; }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const ro = new ResizeObserver(() => { renderer.setSize(host.clientWidth, host.clientHeight); cam.aspect = host.clientWidth / Math.max(1, host.clientHeight); cam.updateProjectionMatrix(); }); ro.observe(host);
  return { setTint(v) { target = Math.max(0, Math.min(1, v)); }, dispose() { cancelAnimationFrame(raf); ro.disconnect(); freeAll(scene, renderer, pmrem); } };
}
