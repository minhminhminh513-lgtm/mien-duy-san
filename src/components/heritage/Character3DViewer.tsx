import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCharacter3D, type Character3DBuildResult } from '../../lib/character3dModels';

interface Character3DViewerProps {
  characterId: string | null;
  accentColor: string;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '').toLowerCase();
    return (
      renderer.includes('swiftshader') ||
      renderer.includes('llvmpipe') ||
      renderer.includes('software')
    );
  } catch {
    return false;
  }
}

function disposeCharacter(build: Character3DBuildResult | null) {
  if (!build) return;
  build.disposables.geometries.forEach((g) => g.dispose());
  build.disposables.materials.forEach((m) => m.dispose());
}

export default function Character3DViewer({ characterId, accentColor }: Character3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeBuildRef = useRef<Character3DBuildResult | null>(null);
  const modelHolderRef = useRef<THREE.Group | null>(null);
  const accentRingMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;

    // Renderer setup with software-GL safety check
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('webgl2') ?? tempCanvas.getContext('webgl');
    const isSoftwareGl = tempCtx ? detectSoftwareGl(tempCtx) : false;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    if (!isSoftwareGl) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Luxury gallery IBL via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0.38, 1.72, 5.15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.18, 0.96, 0);
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 7.2;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.4;
    controls.update();

    // === Luxury Museum Studio Lighting ===
    const hemi = new THREE.HemisphereLight(0xfff4de, 0x0b251e, 0.68);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
    keyLight.position.set(3.2, 5.4, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -1.2;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88f7dc, 1.1);
    rimLight.position.set(-3.5, 3.2, -3.2);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xfde68a, 1.5, 9, 2);
    warmFill.position.set(2.0, 1.1, 2.2);
    scene.add(warmFill);

    // === Brushed-Gold & Obsidian Museum Pedestal ===
    const pedestalGroup = new THREE.Group();
    scene.add(pedestalGroup);

    const baseGeo = new THREE.CylinderGeometry(1.18, 1.28, 0.22, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0f1916,
      roughness: 0.28,
      metalness: 0.52,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.11;
    baseMesh.receiveShadow = true;
    pedestalGroup.add(baseMesh);

    const topPlateGeo = new THREE.CylinderGeometry(1.06, 1.08, 0.04, 48);
    const topPlateMat = new THREE.MeshStandardMaterial({
      color: 0x16241f,
      roughness: 0.22,
      metalness: 0.45,
    });
    const topPlate = new THREE.Mesh(topPlateGeo, topPlateMat);
    topPlate.position.y = -0.01;
    topPlate.receiveShadow = true;
    pedestalGroup.add(topPlate);

    const goldTrimGeo = new THREE.TorusGeometry(1.10, 0.026, 14, 64);
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe6bf5e,
      roughness: 0.22,
      metalness: 0.94,
    });
    const goldTrim = new THREE.Mesh(goldTrimGeo, goldTrimMat);
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.y = 0.005;
    pedestalGroup.add(goldTrim);

    const accentRingGeo = new THREE.TorusGeometry(0.92, 0.016, 10, 64);
    const accentRingMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.6,
    });
    accentRingMatRef.current = accentRingMat;
    const accentRing = new THREE.Mesh(accentRingGeo, accentRingMat);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.012;
    pedestalGroup.add(accentRing);

    // Subtle floating gold dust motes
    const moteCount = isSoftwareGl ? 18 : 36;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i += 1) {
      const ang = (i / moteCount) * Math.PI * 2 * 1.7;
      const rad = 1.05 + (i % 5) * 0.22;
      motePositions[i * 3] = Math.cos(ang) * rad;
      motePositions[i * 3 + 1] = 0.15 + (i % 9) * 0.25;
      motePositions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.045,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Holder for the active character figurine
    const modelHolder = new THREE.Group();
    scene.add(modelHolder);
    modelHolderRef.current = modelHolder;

    // Load initial figurine ONLY if a character is already selected
    if (characterId) {
      const initial = buildCharacter3D(characterId);
      activeBuildRef.current = initial;
      modelHolder.add(initial.group);
    }

    let disposed = false;
    let rafId = 0;
    let needsRender = true;
    const clock = new THREE.Clock();

    const renderOnce = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      needsRender = true;
      if (isSoftwareGl && rafId === 0) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (!disposed) {
            controls.update();
            renderOnce();
          }
        });
      }
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    if (isSoftwareGl) {
      renderOnce();
    } else {
      const animate = () => {
        if (disposed) return;
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        if (activeBuildRef.current) {
          activeBuildRef.current.propGroup.position.y = 0.88 + Math.sin(t * 2.0) * 0.018;
        }
        motes.rotation.y = t * 0.09;
        controls.update();
        if (needsRender || controls.autoRotate || controls.enableDamping) {
          renderOnce();
          needsRender = false;
        }
      };
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      disposeCharacter(activeBuildRef.current);
      activeBuildRef.current = null;
      baseGeo.dispose();
      baseMat.dispose();
      topPlateGeo.dispose();
      topPlateMat.dispose();
      goldTrimGeo.dispose();
      goldTrimMat.dispose();
      accentRingGeo.dispose();
      accentRingMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      requestRenderRef.current = null;
    };
    // Mount once; characterId/accentColor changes are handled cleanly below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap active 3D character mesh smoothly without recreating WebGL context
  useEffect(() => {
    const holder = modelHolderRef.current;
    if (!holder) return;
    if (activeBuildRef.current) {
      holder.remove(activeBuildRef.current.group);
      disposeCharacter(activeBuildRef.current);
      activeBuildRef.current = null;
    }
    if (characterId) {
      const next = buildCharacter3D(characterId);
      activeBuildRef.current = next;
      holder.add(next.group);
    }

    if (accentRingMatRef.current) {
      accentRingMatRef.current.color.set(accentColor);
      accentRingMatRef.current.emissive.set(accentColor);
    }
    requestRenderRef.current?.();
  }, [characterId, accentColor]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Mô hình 3D nhân vật tương tác — kéo để xoay 360 độ"
    />
  );
}
