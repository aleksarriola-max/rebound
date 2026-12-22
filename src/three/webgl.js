/* Tiny shared helpers so callers can check WebGL without loading three.js, and scenes free everything. */
export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}
export function freeAll(scene, renderer, pmrem) {
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }
  });
  if (scene.environment) scene.environment.dispose();
  if (pmrem) pmrem.dispose();
  renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
}
