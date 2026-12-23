import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCharacter3D } from './character3dModels';

const SNAPSHOT_CACHE = new Map<string, string>();

/**
 * Render all 19 real Three.js 3D figurines offscreen using ONE temporary WebGLRenderer
 * into crisp PNG data URLs, cached in memory. Immediately disposes the renderer
 * so browsers never hit WebGL context limits while every card shows the exact 3D model!
 */
export function renderAllCharacter3DSnapshots(characterIds: string[]): Record<string, string> {
  const missing = characterIds.filter((id) => !SNAPSHOT_CACHE.has(id));
  if (missing.length === 0) {
    return Object.fromEntries(characterIds.map((id) => [id, SNAPSHOT_CACHE.get(id)!]));
  }

  const size = 280;
  let renderer: THREE.WebGLRenderer | null = null;
  let envTarget: THREE.WebGLRenderTarget | null = null;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(1);
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.78;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0.28, 1.56, 4.95);
    camera.lookAt(0.18, 0.96, 0);

    // Bright museum portrait lighting
    const hemi = new THREE.HemisphereLight(0xfff8e7, 0x132e26, 0.88);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff3dc, 2.35);
    key.position.set(3.4, 5.2, 4.2);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x99f6e4, 1.0);
    rim.position.set(-3.2, 2.8, -2.5);
    scene.add(rim);

    // Shared mini brushed-gold pedestal disc
    const baseGeo = new THREE.CylinderGeometry(1.18, 1.24, 0.14, 36);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f1c18, roughness: 0.25, metalness: 0.55 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.07;
    scene.add(baseMesh);

    const goldRingGeo = new THREE.TorusGeometry(1.16, 0.032, 10, 48);
    const goldRingMat = new THREE.MeshStandardMaterial({ color: 0xf2ca52, roughness: 0.2, metalness: 0.92 });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.005;
    scene.add(goldRing);

    for (const id of missing) {
      const built = buildCharacter3D(id);
      built.group.rotation.y = -0.18;
      scene.add(built.group);
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      SNAPSHOT_CACHE.set(id, dataUrl);
      scene.remove(built.group);
      built.disposables.geometries.forEach((g) => g.dispose());
      built.disposables.materials.forEach((m) => m.dispose());
    }

    baseGeo.dispose();
    baseMat.dispose();
    goldRingGeo.dispose();
    goldRingMat.dispose();
  } catch {
    // Gracefully skip snapshot generation if headless WebGL is unavailable
  } finally {
    envTarget?.dispose();
    renderer?.dispose();
  }

  const out: Record<string, string> = {};
  for (const id of characterIds) {
    const val = SNAPSHOT_CACHE.get(id);
    if (val) out[id] = val;
  }
  return out;
}
