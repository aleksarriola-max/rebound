/* Live 3D Room (three.js). Loaded only when the Room screen opens.
   The model comes from blender/room.py: stations are named st_<key>, glowing parts use materials glow_<key>. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { hasWebGL, freeAll } from './webgl.js';
export { hasWebGL };

export const STATIONS = ['guard', 'rules', 'clinic', 'twin', 'pharmacy'];

export async function createRoom(host, { reduced = false } = {}) {
  const w = () => host.clientWidth, h = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(w(), h());
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2a3a, 0.55));
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.6); sun.position.set(6, 10, 6); scene.add(sun);

  let gltf;
  try { gltf = await new GLTFLoader().loadAsync('/3d/room.glb'); } catch (e) { freeAll(scene, renderer, pmrem); throw e; }
  const room = gltf.scene; scene.add(room);
  const glow = {}, pos = {};
  room.traverse(o => {
    if (o.isMesh && o.material && /^glow_/.test(o.material.name)) {
      const k = o.material.name.slice(5);
      o.material = o.material.clone();
      (glow[k] = glow[k] || []).push(o.material);
      o.material.emissiveIntensity = 0.5;
    }
    const m = /^st_(\w+)/.exec(o.name);
    if (m) pos[m[1]] = o.getWorldPosition(new THREE.Vector3());
  });
  const guide = room.getObjectByName('guide'), ring = room.getObjectByName('guide_ring');

  // Isometric orthographic camera matching the Blender poster
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const home = { pos: new THREE.Vector3(11, 10.5, 11), look: new THREE.Vector3(0, 0.9, -0.4), zoom: 1 };
  const cur = { look: home.look.clone(), zoom: 1, yaw: 0 }, tgt = { look: home.look.clone(), zoom: 1, yaw: 0 };
  const frame = () => { const a = w() / Math.max(1, h()), hw = Math.max(6.1, 4.6 * a), hh = hw / a; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix(); };
  frame();

  // Gentle drag to turn the room a little
  let drag = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, yaw: tgt.yaw }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (drag) tgt.yaw = Math.max(-0.45, Math.min(0.45, drag.yaw + (e.clientX - drag.x) / 400)); });
  const stop = () => { drag = null; };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop); el.addEventListener('lostpointercapture', stop);

  let active = null, raf = 0, t0 = performance.now();
  const loop = now => {
    const t = (now - t0) / 1000, k = reduced ? 1 : 0.08;
    cur.look.lerp(tgt.look, k); cur.zoom += (tgt.zoom - cur.zoom) * k; cur.yaw += (tgt.yaw - cur.yaw) * k;
    const p = home.pos.clone().sub(home.look).applyAxisAngle(new THREE.Vector3(0, 1, 0), cur.yaw).add(cur.look);
    cam.position.copy(p); cam.lookAt(cur.look); cam.zoom = cur.zoom; cam.updateProjectionMatrix();
    for (const [key, mats] of Object.entries(glow)) {
      const want = key === 'path' ? (active ? 1.2 : 0.6) : key === active ? 4.5 + (reduced ? 0 : Math.sin(t * 6) * 0.8) : active ? 0.15 : 0.5;
      for (const m of mats) m.emissiveIntensity += (want - m.emissiveIntensity) * (reduced ? 1 : 0.12);
    }
    if (guide && !reduced) guide.position.y = Math.sin(t * 1.6) * 0.06;
    if (ring && !reduced) ring.rotation.y = t * 0.8;
    renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const onResize = () => { renderer.setSize(w(), h()); frame(); };
  const ro = new ResizeObserver(onResize); ro.observe(host);

  return {
    focus(key) {
      active = key || null;
      if (key && pos[key]) { tgt.look.copy(pos[key]).add(new THREE.Vector3(0, 0.9, 0)); tgt.zoom = 1.7; }
      else { tgt.look.copy(home.look); tgt.zoom = 1; }
    },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); freeAll(scene, renderer, pmrem); },
  };
}

