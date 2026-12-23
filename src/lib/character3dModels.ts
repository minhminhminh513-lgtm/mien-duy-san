import * as THREE from 'three';

export interface Character3DBuildResult {
  group: THREE.Group;
  propGroup: THREE.Group;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
  };
}

export type OutfitType =
  | 'labcoat'
  | 'scrubs'
  | 'blazer'
  | 'suit'
  | 'hoodie'
  | 'overalls'
  | 'hivis'
  | 'trench'
  | 'vest'
  | 'robe'
  | 'police'
  | 'firefighter'
  | 'chef'
  | 'utility'
  | 'designer'
  | 'tuxedo'
  | 'baba'
  | 'apron';

export type HeadgearType =
  | 'none'
  | 'nursecap'
  | 'glasses'
  | 'headset'
  | 'goggles'
  | 'hardhat'
  | 'beret'
  | 'policecap'
  | 'firehelmet'
  | 'chefhat'
  | 'nonla'
  | 'bandana'
  | 'bun'
  | 'crown';

interface CareerStyle {
  outfit: OutfitType;
  primaryColor: number;
  secondaryColor: number;
  accentColor: number;
  pantsColor: number;
  skinColor: number;
  hairColor: number;
  headgear: HeadgearType;
  headgearColor: number;
  hasGlasses?: boolean;
  blush: number;
  shoeColor: number;
  backdropGlow: string;
}

/** 19 completely distinct modern & traditional career outfits with vivid unique palettes */
export const CHARACTER_3D_STYLES: Record<string, CareerStyle> = {
  // 1. Bác sĩ
  an: { outfit: 'labcoat', primaryColor: 0xf8fafc, secondaryColor: 0x0d9488, accentColor: 0xef4444, pantsColor: 0x0f766e, skinColor: 0xffd7ba, hairColor: 0x1c1411, headgear: 'none', headgearColor: 0x0d9488, hasGlasses: true, blush: 0xf4978e, shoeColor: 0xe2e8f0, backdropGlow: '#14b8a6' },
  // 2. Điều dưỡng viên
  binh: { outfit: 'scrubs', primaryColor: 0x38bdf8, secondaryColor: 0xf8fafc, accentColor: 0xf43f5e, pantsColor: 0x0284c7, skinColor: 0xffdec7, hairColor: 0x201510, headgear: 'nursecap', headgearColor: 0xffffff, blush: 0xf9a8d4, shoeColor: 0xf8fafc, backdropGlow: '#38bdf8' },
  // 3. Dược sĩ
  chi: { outfit: 'labcoat', primaryColor: 0xecfdf5, secondaryColor: 0x10b981, accentColor: 0xfacc15, pantsColor: 0x065f46, skinColor: 0xffdbc4, hairColor: 0x1b1310, headgear: 'bun', headgearColor: 0x10b981, hasGlasses: true, blush: 0xf48fb1, shoeColor: 0x064e3b, backdropGlow: '#10b981' },
  // 4. Giáo viên
  dung: { outfit: 'blazer', primaryColor: 0xf43f5e, secondaryColor: 0xfffbeb, accentColor: 0xfbbf24, pantsColor: 0x1f2937, skinColor: 0xffdec7, hairColor: 0x1f1713, headgear: 'bun', headgearColor: 0xfbbf24, blush: 0xf9a8d4, shoeColor: 0x881337, backdropGlow: '#fb7185' },
  // 5. Giảng viên
  khaiminh: { outfit: 'suit', primaryColor: 0x1e3a8a, secondaryColor: 0xffffff, accentColor: 0xeab308, pantsColor: 0x0f172a, skinColor: 0xf4c4a2, hairColor: 0x27272a, headgear: 'glasses', headgearColor: 0xd4a442, hasGlasses: true, blush: 0xe9967a, shoeColor: 0x1c1917, backdropGlow: '#6366f1' },
  // 6. Lập trình viên
  mailinh: { outfit: 'hoodie', primaryColor: 0x7c3aed, secondaryColor: 0x22d3ee, accentColor: 0xf472b6, pantsColor: 0x1e1b4b, skinColor: 0xffdcc5, hairColor: 0x18181b, headgear: 'headset', headgearColor: 0x06b6d4, blush: 0xf48fb1, shoeColor: 0x38bdf8, backdropGlow: '#8b5cf6' },
  // 7. Kỹ sư cơ khí
  tuankiet: { outfit: 'overalls', primaryColor: 0x2563eb, secondaryColor: 0xf97316, accentColor: 0xfacc15, pantsColor: 0x1d4ed8, skinColor: 0xf2bfa0, hairColor: 0x1c1917, headgear: 'goggles', headgearColor: 0x38bdf8, blush: 0xe9967a, shoeColor: 0x431407, backdropGlow: '#3b82f6' },
  // 8. Kỹ sư xây dựng
  hungson: { outfit: 'hivis', primaryColor: 0xf97316, secondaryColor: 0xfef08a, accentColor: 0x334155, pantsColor: 0x334155, skinColor: 0xefb995, hairColor: 0x1c1917, headgear: 'hardhat', headgearColor: 0xfacc15, blush: 0xe08e79, shoeColor: 0x78350f, backdropGlow: '#f97316' },
  // 9. Kiến trúc sư
  ngocha: { outfit: 'trench', primaryColor: 0xd9a05b, secondaryColor: 0x18181b, accentColor: 0xfef3c7, pantsColor: 0x292524, skinColor: 0xffdec7, hairColor: 0x1a1210, headgear: 'beret', headgearColor: 0x18181b, hasGlasses: true, blush: 0xf4a09a, shoeColor: 0x451a03, backdropGlow: '#f59e0b' },
  // 10. Kế toán
  baolong: { outfit: 'vest', primaryColor: 0x475569, secondaryColor: 0xf8fafc, accentColor: 0xbe123c, pantsColor: 0x1e293b, skinColor: 0xf7cdb0, hairColor: 0x1c1917, headgear: 'glasses', headgearColor: 0x94a3b8, hasGlasses: true, blush: 0xeaa098, shoeColor: 0x0f172a, backdropGlow: '#94a3b8' },
  // 11. Luật sư
  thanhthao: { outfit: 'robe', primaryColor: 0x111827, secondaryColor: 0xffffff, accentColor: 0xf2ca52, pantsColor: 0x09090b, skinColor: 0xffdec7, hairColor: 0x1c1418, headgear: 'bun', headgearColor: 0xf2ca52, blush: 0xf4a0be, shoeColor: 0x09090b, backdropGlow: '#eab308' },
  // 12. Cảnh sát
  giahuy: { outfit: 'police', primaryColor: 0x0b3b2e, secondaryColor: 0x14532d, accentColor: 0xfacc15, pantsColor: 0x064e3b, skinColor: 0xf5c5a3, hairColor: 0x1c1917, headgear: 'policecap', headgearColor: 0x0b3b2e, blush: 0xe9967a, shoeColor: 0x020617, backdropGlow: '#22c55e' },
  // 13. Lính cứu hỏa
  trongnghia: { outfit: 'firefighter', primaryColor: 0xdc2626, secondaryColor: 0xfef08a, accentColor: 0xf97316, pantsColor: 0x991b1b, skinColor: 0xf1bfa0, hairColor: 0x1c1917, headgear: 'firehelmet', headgearColor: 0xfacc15, blush: 0xe59680, shoeColor: 0x18181b, backdropGlow: '#ef4444' },
  // 14. Đầu bếp
  khanhvy: { outfit: 'chef', primaryColor: 0xffffff, secondaryColor: 0xe11d48, accentColor: 0xf59e0b, pantsColor: 0x1f2937, skinColor: 0xffdbc4, hairColor: 0x1c1610, headgear: 'chefhat', headgearColor: 0xffffff, blush: 0xf48fb1, shoeColor: 0x111827, backdropGlow: '#f97316' },
  // 15. Nhiếp ảnh gia
  ngocdiep: { outfit: 'utility', primaryColor: 0x65a30d, secondaryColor: 0xf59e0b, accentColor: 0x0f172a, pantsColor: 0x3f6212, skinColor: 0xffdec7, hairColor: 0x1d1311, headgear: 'beret', headgearColor: 0x365314, blush: 0xf98ca8, shoeColor: 0x422006, backdropGlow: '#84cc16' },
  // 16. Nhà thiết kế đồ họa
  phuonganh: { outfit: 'designer', primaryColor: 0xec4899, secondaryColor: 0x06b6d4, accentColor: 0xfde047, pantsColor: 0x1e293b, skinColor: 0xffe0cb, hairColor: 0x1a1214, headgear: 'beret', headgearColor: 0xdb2777, blush: 0xf9a8d4, shoeColor: 0x0891b2, backdropGlow: '#ec4899' },
  // 17. Diễn viên
  ducthinh: { outfit: 'tuxedo', primaryColor: 0x581c87, secondaryColor: 0xf2ca52, accentColor: 0xf43f5e, pantsColor: 0x3b0764, skinColor: 0xf8cfae, hairColor: 0x18181b, headgear: 'crown', headgearColor: 0xfacc15, blush: 0xf472b6, shoeColor: 0x0f172a, backdropGlow: '#c084fc' },
  // 18. Nông dân
  nhatnam: { outfit: 'baba', primaryColor: 0x92400e, secondaryColor: 0x15803d, accentColor: 0xfef08a, pantsColor: 0x1c1917, skinColor: 0xebb48d, hairColor: 0x1a1512, headgear: 'nonla', headgearColor: 0xf0d28b, blush: 0xe08e79, shoeColor: 0x451a03, backdropGlow: '#eab308' },
  // 19. Thợ thủ công
  bebong: { outfit: 'apron', primaryColor: 0xc2410c, secondaryColor: 0xfef3c7, accentColor: 0x0ea5e9, pantsColor: 0x292524, skinColor: 0xffdfc8, hairColor: 0x241612, headgear: 'bandana', headgearColor: 0x0284c7, blush: 0xf472b6, shoeColor: 0x7c2d12, backdropGlow: '#fb923c' },
};

function makeMat(
  disposables: Character3DBuildResult['disposables'],
  params: THREE.MeshStandardMaterialParameters,
): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial(params);
  disposables.materials.push(m);
  return m;
}

function makePhysMat(
  disposables: Character3DBuildResult['disposables'],
  params: THREE.MeshPhysicalMaterialParameters,
): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial(params);
  disposables.materials.push(m);
  return m;
}

function makeGeo<T extends THREE.BufferGeometry>(
  disposables: Character3DBuildResult['disposables'],
  g: T,
): T {
  disposables.geometries.push(g);
  return g;
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  cast = true,
  receive = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

/** Build a uniquely dressed 3D profession figurine with distinct outfit silhouette + large side career prop */
export function buildCharacter3D(characterId: string): Character3DBuildResult {
  const style = CHARACTER_3D_STYLES[characterId] ?? CHARACTER_3D_STYLES.an;
  const disposables: Character3DBuildResult['disposables'] = {
    geometries: [],
    materials: [],
  };

  const group = new THREE.Group();
  const body = new THREE.Group();
  body.position.set(-0.22, 0, 0);
  group.add(body);

  // Materials
  const skinMat = makeMat(disposables, { color: style.skinColor, roughness: 0.56, metalness: 0.02 });
  const primaryMat = makePhysMat(disposables, {
    color: style.primaryColor,
    roughness: style.outfit === 'robe' || style.outfit === 'tuxedo' ? 0.36 : 0.52,
    metalness: style.outfit === 'tuxedo' ? 0.22 : 0.05,
    sheen: style.outfit === 'hoodie' || style.outfit === 'trench' || style.outfit === 'baba' ? 0.5 : 0.25,
    sheenColor: new THREE.Color(style.accentColor).multiplyScalar(0.7),
  });
  const secondaryMat = makeMat(disposables, { color: style.secondaryColor, roughness: 0.48, metalness: 0.06 });
  const accentMat = makeMat(disposables, { color: style.accentColor, roughness: 0.32, metalness: 0.25 });
  const pantsMat = makeMat(disposables, { color: style.pantsColor, roughness: 0.65, metalness: 0.05 });
  const hairMat = makeMat(disposables, { color: style.hairColor, roughness: 0.44, metalness: 0.08 });
  const goldMat = makeMat(disposables, { color: 0xf2ca52, roughness: 0.2, metalness: 0.92 });
  const silverMat = makeMat(disposables, { color: 0xeaf2fa, roughness: 0.14, metalness: 0.96 });
  const darkMat = makeMat(disposables, { color: 0x111827, roughness: 0.35, metalness: 0.3 });
  const whiteMat = makeMat(disposables, { color: 0xffffff, roughness: 0.12 });
  const redMat = makeMat(disposables, { color: 0xe11d48, roughness: 0.32, metalness: 0.08 });
  const woodMat = makeMat(disposables, { color: 0x8b4f21, roughness: 0.62 });
  const shoeMat = makeMat(disposables, { color: style.shoeColor, roughness: 0.36, metalness: 0.12 });
  const blushMat = makeMat(disposables, { color: style.blush, roughness: 0.85, transparent: true, opacity: 0.58 });

  // === Shoes & Legs ===
  const shoeGeo = makeGeo(disposables, new THREE.SphereGeometry(0.115, 18, 12));
  shoeGeo.scale(0.95, 0.56, 1.38);
  [-0.145, 0.145].forEach((x) => {
    const shoe = addMesh(body, shoeGeo, shoeMat);
    shoe.position.set(x, 0.058, 0.04);
  });

  const legGeo = makeGeo(disposables, new THREE.CylinderGeometry(0.095, 0.082, 0.48, 16));
  [-0.145, 0.145].forEach((x) => {
    const leg = addMesh(body, legGeo, pantsMat);
    leg.position.set(x, 0.31, 0);
  });

  // === DIVERSE OUTFIT TORSO SILHOUETTES ===
  const armSleeveMat =
    style.outfit === 'hivis' || style.outfit === 'vest' || style.outfit === 'apron' || style.outfit === 'overalls'
      ? secondaryMat
      : primaryMat;

  if (style.outfit === 'labcoat' || style.outfit === 'trench' || style.outfit === 'robe') {
    // Long tailored coat / gown with visible inner shirt/lapel
    const coatPts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.40, 0), new THREE.Vector2(0.35, 0.32),
      new THREE.Vector2(0.30, 0.62), new THREE.Vector2(0.34, 0.86), new THREE.Vector2(0.22, 0.96), new THREE.Vector2(0, 0.96),
    ];
    const coat = addMesh(body, makeGeo(disposables, new THREE.LatheGeometry(coatPts, 28)), primaryMat);
    coat.position.y = 0.35;
    // Inner V-shirt panel
    const inner = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.18, 0.68, 0.05)), secondaryMat);
    inner.position.set(0, 0.88, 0.27);
    // Double lapels
    [-0.13, 0.13].forEach((x) => {
      const lapel = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.075, 0.36, 0.055)), style.outfit === 'robe' ? whiteMat : accentMat);
      lapel.position.set(x, 1.12, 0.26);
      lapel.rotation.z = x > 0 ? -0.22 : 0.22;
    });
    if (style.outfit === 'trench') {
      const belt = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.31, 0.045, 10, 28)), darkMat);
      belt.rotation.x = Math.PI / 2; belt.position.y = 0.84;
    }
    if (characterId === 'an') {
      // Doctor stethoscope loop around neck
      const steth = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.21, 0.022, 10, 28, Math.PI * 1.2)), darkMat);
      steth.position.set(0, 1.24, 0.15); steth.rotation.x = 0.72; steth.rotation.z = -0.3;
      const chest = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.045, 0.045, 0.025, 14)), silverMat);
      chest.rotation.x = Math.PI / 2; chest.position.set(0, 1.01, 0.32);
    }
  } else if (style.outfit === 'hoodie') {
    // Cozy sporty boxy hoodie + front kangaroo pocket + hood collar
    const torso = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.60, 0.66, 0.44)), primaryMat);
    torso.position.set(0, 0.96, 0);
    const hem = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.33, 0.32, 0.10, 22)), secondaryMat);
    hem.position.set(0, 0.63, 0);
    const pocket = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.34, 0.18, 0.08)), secondaryMat);
    pocket.position.set(0, 0.78, 0.23);
    const hood = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.23, 0.068, 12, 24)), primaryMat);
    hood.rotation.x = Math.PI / 2 - 0.3; hood.position.set(0, 1.32, -0.06);
  } else if (style.outfit === 'overalls') {
    // Shirt + denim/cobalt overalls with visible straps & chest pocket
    const shirt = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.28, 0.30, 0.64, 22)), secondaryMat);
    shirt.position.set(0, 0.98, 0);
    const bib = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.50, 0.36)), primaryMat);
    bib.position.set(0, 0.84, 0.05);
    const lower = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.31, 0.32, 0.24, 22)), primaryMat);
    lower.position.set(0, 0.58, 0);
    [-0.14, 0.14].forEach((x) => {
      const strap = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.065, 0.32, 0.38)), primaryMat);
      strap.position.set(x, 1.15, 0.01);
      const buckle = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.06, 0.06, 0.04)), goldMat);
      buckle.position.set(x, 1.07, 0.22);
    });
  } else if (style.outfit === 'hivis' || style.outfit === 'firefighter') {
    // Safety coat/vest with glowing horizontal reflective stripes!
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.30, 0.34, 0.72, 24)), primaryMat);
    torso.position.set(0, 0.92, 0);
    [0.72, 0.92].forEach((yy) => {
      const stripe = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.318, 0.028, 10, 28)), secondaryMat);
      stripe.rotation.x = Math.PI / 2; stripe.position.y = yy;
    });
    if (style.outfit === 'hivis') {
      [-0.12, 0.12].forEach((x) => {
        const vs = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.055, 0.44, 0.04)), secondaryMat);
        vs.position.set(x, 1.08, 0.29);
      });
    }
  } else if (style.outfit === 'chef') {
    // Double-breasted white chef coat with dual buttons & red neckerchief
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.30, 0.34, 0.70, 24)), primaryMat);
    torso.position.set(0, 0.94, 0);
    const scarf = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.18, 0.042, 10, 22)), secondaryMat);
    scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.29, 0.02);
    for (let r = 0; r < 3; r += 1) {
      [-0.08, 0.08].forEach((x) => {
        const btn = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.024, 10, 10)), darkMat);
        btn.position.set(x, 0.80 + r * 0.14, 0.31);
      });
    }
  } else if (style.outfit === 'police') {
    // Sharp police tunic with brass buttons, belt & golden chest badge
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.30, 0.32, 0.70, 24)), primaryMat);
    torso.position.set(0, 0.94, 0);
    const belt = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.31, 0.045, 10, 26)), darkMat);
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.68;
    const buckle = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.11, 0.09, 0.04)), goldMat);
    buckle.position.set(0, 0.68, 0.32);
    const badge = addMesh(body, makeGeo(disposables, new THREE.OctahedronGeometry(0.055, 0)), goldMat);
    badge.position.set(-0.14, 1.09, 0.29); badge.scale.set(1, 1.2, 0.35);
    [-0.25, 0.25].forEach((x) => {
      const ep = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.14, 0.04, 0.14)), goldMat);
      ep.position.set(x, 1.28, 0);
    });
  } else if (style.outfit === 'tuxedo') {
    // Glamorous stage tuxedo + shoulder capelet + bold bow tie
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.30, 0.31, 0.68, 24)), primaryMat);
    torso.position.set(0, 0.94, 0);
    const vest = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.20, 0.42, 0.06)), whiteMat);
    vest.position.set(0, 1.02, 0.27);
    const bow = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.18, 0.075, 0.04)), accentMat);
    bow.position.set(0, 1.24, 0.30);
    const cape = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.68, 0.56, 0.05)), secondaryMat);
    cape.position.set(0, 0.96, -0.25); cape.rotation.x = 0.18;
  } else if (style.outfit === 'apron') {
    // Cream shirt + prominent leather craftsman apron
    const shirt = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.28, 0.30, 0.68, 22)), secondaryMat);
    shirt.position.set(0, 0.95, 0);
    const apron = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.68, 0.12)), primaryMat);
    apron.position.set(0, 0.78, 0.22);
    const strap = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.19, 0.025, 8, 22)), primaryMat);
    strap.rotation.x = Math.PI / 2 - 0.3; strap.position.set(0, 1.28, 0);
  } else if (style.outfit === 'baba') {
    // Traditional rustic áo bà ba + checkered khăn rằn neck scarf
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.29, 0.36, 0.72, 24)), primaryMat);
    torso.position.set(0, 0.90, 0);
    const scarf = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.18, 0.045, 10, 22)), secondaryMat);
    scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.28, 0.03);
    [-0.08, 0.08].forEach((x) => {
      const end = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.085, 0.28, 0.035)), secondaryMat);
      end.position.set(x, 1.09, 0.27); end.rotation.z = x > 0 ? -0.15 : 0.15;
    });
  } else if (style.outfit === 'designer') {
    // Vibrant asymmetrical fashion jacket + chunky bright scarf
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.30, 0.34, 0.68, 24)), primaryMat);
    torso.position.set(0, 0.94, 0);
    const sash = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.22, 0.64, 0.36)), secondaryMat);
    sash.position.set(0.12, 0.95, 0.06); sash.rotation.z = -0.35;
    const scarf = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.21, 0.055, 10, 24)), accentMat);
    scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.28, 0.02);
  } else {
    // Crisp blazer / suit / vest / scrubs / utility jacket
    const torso = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.29, 0.32, 0.68, 24)), primaryMat);
    torso.position.set(0, 0.94, 0);
    const front = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.16, 0.56, 0.06)), secondaryMat);
    front.position.set(0, 0.98, 0.27);
    if (style.outfit === 'suit' || style.outfit === 'vest' || style.outfit === 'blazer') {
      const tie = addMesh(body, makeGeo(disposables, new THREE.ConeGeometry(0.055, 0.34, 6)), accentMat);
      tie.rotation.x = Math.PI; tie.position.set(0, 1.04, 0.31);
    }
    if (style.outfit === 'utility') {
      [-0.14, 0.14].forEach((x) => {
        const pkt = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.14, 0.14, 0.05)), secondaryMat);
        pkt.position.set(x, 0.84, 0.29);
      });
    }
  }

  // Collar highlight
  const collar = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.15, 0.032, 10, 24)), goldMat);
  collar.rotation.x = Math.PI / 2; collar.position.set(0, 1.32, 0);

  // === Sculpted Head ===
  const headGeo = makeGeo(disposables, new THREE.SphereGeometry(0.365, 30, 24));
  headGeo.scale(1.04, 0.96, 0.96);
  const head = addMesh(body, headGeo, skinMat);
  head.position.set(0, 1.65, 0.01);

  const earGeo = makeGeo(disposables, new THREE.SphereGeometry(0.076, 12, 12));
  [-0.365, 0.365].forEach((x) => {
    const ear = addMesh(body, earGeo, skinMat);
    ear.position.set(x, 1.62, -0.02);
    ear.scale.set(0.65, 1.0, 0.8);
  });

  // Eyes & catchlights
  const eyeGeo = makeGeo(disposables, new THREE.SphereGeometry(0.054, 14, 12));
  const glintGeo = makeGeo(disposables, new THREE.SphereGeometry(0.02, 10, 10));
  [-0.13, 0.13].forEach((x) => {
    const eye = addMesh(body, eyeGeo, darkMat, false, false);
    eye.position.set(x, 1.66, 0.315); eye.scale.set(0.88, 1.15, 0.55);
    const glint = addMesh(body, glintGeo, whiteMat, false, false);
    glint.position.set(x + 0.017, 1.688, 0.342);
  });

  // Optional stylish spectacles
  if (style.hasGlasses || style.headgear === 'glasses') {
    const rimMat = makeMat(disposables, { color: 0x1e293b, roughness: 0.25, metalness: 0.7 });
    [-0.135, 0.135].forEach((x) => {
      const frame = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.092, 0.014, 8, 22)), rimMat, false, false);
      frame.position.set(x, 1.66, 0.34);
    });
    const bridge = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.09, 0.016, 0.016)), rimMat, false, false);
    bridge.position.set(0, 1.67, 0.345);
  }

  // Cheeks & smile
  const blushGeo = makeGeo(disposables, new THREE.SphereGeometry(0.06, 12, 10));
  [-0.21, 0.21].forEach((x) => {
    const cheek = addMesh(body, blushGeo, blushMat, false, false);
    cheek.position.set(x, 1.575, 0.295); cheek.scale.set(1.25, 0.65, 0.3);
  });
  const smile = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.062, 0.013, 8, 16, Math.PI)), redMat, false, false);
  smile.position.set(0, 1.56, 0.326); smile.rotation.z = Math.PI; smile.rotation.x = -0.2;

  // Hair cap & bangs
  const hairCap = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.382, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat);
  hairCap.position.set(0, 1.675, -0.02); hairCap.rotation.x = -0.22;
  [-0.20, 0.20].forEach((x) => {
    const bang = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.145, 14, 12)), hairMat);
    bang.position.set(x, 1.83, 0.22); bang.scale.set(1.15, 0.58, 0.68);
  });

  // === DIVERSE CAREER HEADGEAR ===
  const hatMat = makeMat(disposables, { color: style.headgearColor, roughness: 0.42, metalness: 0.14 });

  if (style.headgear === 'nursecap') {
    const cap = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.16, 0.18)), whiteMat);
    cap.position.set(0, 2.02, 0.04); cap.rotation.x = -0.2;
    const c1 = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.12, 0.04, 0.04)), redMat);
    c1.position.set(0, 2.02, 0.14);
    const c2 = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.04, 0.12, 0.04)), redMat);
    c2.position.set(0, 2.02, 0.14);
  } else if (style.headgear === 'hardhat' || style.headgear === 'firehelmet') {
    const dome = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.405, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54)), hatMat);
    dome.position.set(0, 1.76, -0.02);
    const brim = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.46, 0.48, 0.04, 24)), hatMat);
    brim.position.set(0, 1.81, 0.02);
    if (style.headgear === 'firehelmet') {
      const shield = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.18, 0.22, 0.05)), redMat);
      shield.position.set(0, 1.98, 0.36);
    }
  } else if (style.headgear === 'chefhat') {
    const band = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.35, 0.34, 0.24, 22)), whiteMat);
    band.position.set(0, 1.96, -0.01);
    [[-0.14, 2.15], [0, 2.22], [0.14, 2.15]].forEach(([x, y]) => {
      const puff = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.20, 16, 14)), whiteMat);
      puff.position.set(x, y, -0.01);
    });
  } else if (style.headgear === 'policecap') {
    const crown = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.42, 0.36, 0.20, 24)), hatMat);
    crown.position.set(0, 1.96, -0.01);
    const visor = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.34, 0.38, 0.035, 18, 1, false, -0.9, 1.8)), darkMat);
    visor.position.set(0, 1.86, 0.19); visor.rotation.x = 0.16;
    const emblem = addMesh(body, makeGeo(disposables, new THREE.OctahedronGeometry(0.06, 0)), goldMat);
    emblem.position.set(0, 1.98, 0.38);
  } else if (style.headgear === 'headset') {
    const band = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.39, 0.032, 10, 26, Math.PI)), darkMat);
    band.position.set(0, 1.66, 0);
    [-0.38, 0.38].forEach((x) => {
      const cup = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16)), hatMat);
      cup.rotation.z = Math.PI / 2; cup.position.set(x, 1.64, 0);
    });
  } else if (style.headgear === 'goggles') {
    const strap = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.37, 0.028, 8, 28)), darkMat);
    strap.rotation.x = Math.PI / 2 - 0.18; strap.position.set(0, 1.86, 0);
    [-0.14, 0.14].forEach((x) => {
      const lens = addMesh(body, makeGeo(disposables, new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16)), hatMat);
      lens.rotation.x = Math.PI / 2; lens.position.set(x, 1.89, 0.35);
    });
  } else if (style.headgear === 'beret') {
    const beretGeo = makeGeo(disposables, new THREE.SphereGeometry(0.41, 22, 16));
    beretGeo.scale(1.12, 0.36, 1.05);
    const beret = addMesh(body, beretGeo, hatMat);
    beret.position.set(-0.04, 2.0, -0.02); beret.rotation.z = 0.18;
  } else if (style.headgear === 'nonla') {
    const cone = addMesh(body, makeGeo(disposables, new THREE.ConeGeometry(0.68, 0.34, 34, 1, true)), makeMat(disposables, { color: style.headgearColor, roughness: 0.72, side: THREE.DoubleSide }));
    cone.position.set(0, 2.04, -0.02); cone.rotation.x = -0.14;
    const rim = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.675, 0.016, 8, 34)), goldMat);
    rim.rotation.x = Math.PI / 2 - 0.14; rim.position.set(0, 1.875, -0.04);
  } else if (style.headgear === 'bandana') {
    const bd = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.375, 0.045, 10, 28)), hatMat);
    bd.rotation.x = Math.PI / 2 - 0.16; bd.position.set(0, 1.86, 0);
  } else if (style.headgear === 'bun') {
    const bun = addMesh(body, makeGeo(disposables, new THREE.SphereGeometry(0.18, 18, 14)), hairMat);
    bun.position.set(0, 2.06, -0.14);
    const bow = addMesh(body, makeGeo(disposables, new THREE.BoxGeometry(0.22, 0.08, 0.05)), hatMat);
    bow.position.set(0, 2.0, -0.26);
  } else if (style.headgear === 'crown') {
    const ring = addMesh(body, makeGeo(disposables, new THREE.TorusGeometry(0.24, 0.032, 10, 24)), goldMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.03, 0);
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      const tip = addMesh(body, makeGeo(disposables, new THREE.ConeGeometry(0.05, 0.16, 6)), goldMat);
      tip.position.set(Math.cos(a) * 0.24, 2.11, Math.sin(a) * 0.24);
    }
  }

  // === Arms ===
  const armGeo = makeGeo(disposables, new THREE.CapsuleGeometry(0.075, 0.3, 10, 16));
  const handGeo = makeGeo(disposables, new THREE.SphereGeometry(0.072, 14, 12));

  const leftArm = addMesh(body, armGeo, armSleeveMat);
  leftArm.position.set(-0.35, 1.06, 0.04); leftArm.rotation.z = 0.38; leftArm.rotation.x = -0.22;
  const leftHand = addMesh(body, handGeo, skinMat);
  leftHand.position.set(-0.44, 0.86, 0.12);

  const rightArm = addMesh(body, armGeo, armSleeveMat);
  rightArm.position.set(0.36, 1.09, 0.08); rightArm.rotation.z = -0.68; rightArm.rotation.x = -0.45;
  const rightHand = addMesh(body, handGeo, skinMat);
  rightHand.position.set(0.52, 1.0, 0.24);

  // === SIDE DISPLAY PLINTH + UNMISTAKABLE LARGE 3D PROFESSION PROP ===
  const standGroup = new THREE.Group();
  standGroup.position.set(0.66, 0, 0.1);
  group.add(standGroup);

  const standMat = makeMat(disposables, { color: 0x162620, roughness: 0.25, metalness: 0.55 });
  const standBase = addMesh(standGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.32, 0.36, 0.44, 26)), standMat);
  standBase.position.y = 0.22;
  const standRim = addMesh(standGroup, makeGeo(disposables, new THREE.TorusGeometry(0.325, 0.022, 10, 30)), goldMat);
  standRim.rotation.x = Math.PI / 2; standRim.position.y = 0.44;

  const propGroup = new THREE.Group();
  propGroup.position.set(0.66, 0.88, 0.12);
  group.add(propGroup);

  switch (characterId) {
    case 'an': {
      // Doctor: white medical kit with glowing red cross
      const bag = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.52, 0.38, 0.26)), whiteMat);
      bag.position.y = -0.14;
      const hdl = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.11, 0.028, 8, 18, Math.PI)), darkMat);
      hdl.position.y = 0.06;
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.24, 0.08, 0.29)), redMat).position.y = -0.14;
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.08, 0.24, 0.29)), redMat).position.y = -0.14;
      break;
    }
    case 'binh': {
      // Nurse: glossy clipboard + bright red heart badge
      const board = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.62, 0.04)), makeMat(disposables, { color: 0x0284c7, roughness: 0.35 }));
      board.rotation.y = -0.22;
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.38, 0.50, 0.05)), whiteMat).rotation.y = -0.22;
      const cross1 = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.20, 0.065, 0.07)), redMat);
      cross1.position.set(0, 0.02, 0.02); cross1.rotation.y = -0.22;
      const cross2 = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.065, 0.20, 0.07)), redMat);
      cross2.position.set(0, 0.02, 0.02); cross2.rotation.y = -0.22;
      break;
    }
    case 'chi': {
      // Pharmacist: colorful glowing glass medicine bottles
      [[0, 0.14, 0x10b981], [-0.18, 0.11, 0xfacc15], [0.18, 0.10, 0xf43f5e]].forEach(([x, r, col]) => {
        const bottle = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(r * 0.72, r, 0.44, 18)), makePhysMat(disposables, { color: col, roughness: 0.12, clearcoat: 1.0 }));
        bottle.position.set(x, -0.18, x === 0 ? 0.05 : -0.04);
        addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(r * 0.52, r * 0.52, 0.10, 14)), whiteMat).position.set(x, 0.08, x === 0 ? 0.05 : -0.04);
      });
      break;
    }
    case 'dung': {
      // Teacher: colorful stacked textbooks + shiny red apple on top!
      [[0x2563eb, -0.32], [0xfbbf24, -0.19], [0x10b981, -0.06]].forEach(([col, yy], idx) => {
        const bk = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.12, 0.34)), makeMat(disposables, { color: col, roughness: 0.5 }));
        bk.position.y = yy; bk.rotation.y = idx * 0.15 - 0.12;
      });
      const apple = addMesh(propGroup, makeGeo(disposables, new THREE.SphereGeometry(0.14, 18, 14)), redMat);
      apple.position.y = 0.14;
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.015, 0.015, 0.10, 6)), woodMat).position.y = 0.30;
      break;
    }
    case 'khaiminh': {
      // Lecturer: golden-ribbon graduation diploma scroll + tablet
      const scroll = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.095, 0.095, 0.68, 22)), whiteMat);
      scroll.rotation.z = 0.42; scroll.position.y = 0.04;
      const rib = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.102, 0.025, 10, 22)), redMat);
      rib.rotation.x = Math.PI / 2; rib.rotation.y = 0.42; rib.position.y = 0.04;
      const cap = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.46, 0.05, 0.46)), darkMat);
      cap.position.y = -0.34;
      break;
    }
    case 'mailinh': {
      // Programmer: glowing open modern laptop with cyan screen!
      const base = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.56, 0.045, 0.40)), silverMat);
      base.position.set(0, -0.34, 0.08);
      const lid = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.56, 0.42, 0.04)), darkMat);
      lid.position.set(0, -0.14, -0.10); lid.rotation.x = -0.22;
      const screen = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.49, 0.35, 0.05)), makeMat(disposables, { color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.72 }), false, false);
      screen.position.set(0, -0.14, -0.095); screen.rotation.x = -0.22;
      break;
    }
    case 'tuankiet': {
      // Mechanical engineer: huge chrome wrench + golden gear wheel
      const gear = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.24, 0.075, 10, 24)), goldMat);
      gear.position.y = -0.04; gear.rotation.y = -0.25;
      const wrench = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.11, 0.68, 0.05)), silverMat);
      wrench.rotation.z = -0.42; wrench.position.set(0.08, 0.08, 0.09);
      break;
    }
    case 'hungson': {
      // Civil engineer: bright rolled blueprint tubes + yellow cone
      const bp1 = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.085, 0.085, 0.72, 18)), makeMat(disposables, { color: 0x38bdf8, roughness: 0.4 }));
      bp1.rotation.z = 0.25; bp1.position.set(-0.08, 0.0, 0);
      const cone = addMesh(propGroup, makeGeo(disposables, new THREE.ConeGeometry(0.18, 0.44, 20)), makeMat(disposables, { color: 0xf97316, roughness: 0.4 }));
      cone.position.set(0.16, -0.18, 0.06);
      const stripe = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.11, 0.024, 8, 20)), whiteMat);
      stripe.rotation.x = Math.PI / 2; stripe.position.set(0.16, -0.18, 0.06);
      break;
    }
    case 'ngocha': {
      // Architect: sleek white miniature skyscraper building scale model
      const m1 = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.24, 0.68, 0.24)), whiteMat);
      m1.position.set(-0.10, -0.08, 0);
      const m2 = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.22, 0.44, 0.22)), makeMat(disposables, { color: 0xf59e0b, roughness: 0.3 }));
      m2.position.set(0.14, -0.20, 0.04);
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8)), goldMat).position.set(-0.10, 0.36, 0);
      break;
    }
    case 'baolong': {
      // Accountant: large classic calculator + stacked gold coins
      const calc = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.44, 0.56, 0.08)), darkMat);
      calc.rotation.y = -0.2; calc.rotation.x = -0.18; calc.position.y = -0.06;
      const scr = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.34, 0.14, 0.095)), makeMat(disposables, { color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.45 }));
      scr.position.set(0, 0.12, -0.03); scr.rotation.y = -0.2; scr.rotation.x = -0.18;
      for (let i = 0; i < 4; i += 1) {
        addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.11, 0.11, 0.05, 18)), goldMat).position.set(0.22, -0.36 + i * 0.06, 0.14);
      }
      break;
    }
    case 'thanhthao': {
      // Lawyer: gleaming golden scales of justice!
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.035, 0.045, 0.72, 12)), goldMat).position.y = -0.04;
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.22, 0.26, 0.06, 20)), goldMat).position.y = -0.38;
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.62, 0.04, 0.04)), goldMat).position.y = 0.28;
      [-0.26, 0.26].forEach((x) => {
        const pan = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.14, 0.07, 0.06, 18)), goldMat);
        pan.position.set(x, 0.02, 0);
      });
      break;
    }
    case 'giahuy': {
      // Police: gleaming golden shield emblem & megaphone
      const shield = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.28, 0.22, 0.08, 6)), goldMat);
      shield.rotation.x = Math.PI / 2 - 0.1; shield.position.y = -0.02;
      const star = addMesh(propGroup, makeGeo(disposables, new THREE.OctahedronGeometry(0.12, 0)), makeMat(disposables, { color: 0x059669, roughness: 0.2, metalness: 0.5 }));
      star.position.set(0, -0.02, 0.05);
      break;
    }
    case 'trongnghia': {
      // Firefighter: bright red fire extinguisher tank!
      const tank = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.18, 0.18, 0.62, 24)), redMat);
      tank.position.y = -0.08;
      const dome = addMesh(propGroup, makeGeo(disposables, new THREE.SphereGeometry(0.18, 22, 16)), redMat);
      dome.position.y = 0.23;
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.22, 0.06, 0.10)), darkMat).position.set(0, 0.42, 0);
      const hose = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.032, 0.032, 0.36, 10)), darkMat);
      hose.position.set(0.22, 0.18, 0); hose.rotation.z = -0.5;
      break;
    }
    case 'khanhvy': {
      // Chef: shiny steel frying pan with colorful sunny-side egg!
      const pan = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.28, 0.24, 0.09, 26)), darkMat);
      pan.rotation.x = 0.55; pan.position.y = -0.06;
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10)), woodMat).position.set(0, -0.24, 0.26);
      const eggW = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 18)), whiteMat);
      eggW.rotation.x = 0.55; eggW.position.set(0, -0.02, 0.02);
      const yolk = addMesh(propGroup, makeGeo(disposables, new THREE.SphereGeometry(0.075, 16, 12)), makeMat(disposables, { color: 0xfacc15, roughness: 0.2 }));
      yolk.position.set(0, 0.01, 0.03);
      break;
    }
    case 'ngocdiep': {
      // Photographer: sleek big DSLR camera with glass telephoto lens
      const cam = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.52, 0.34, 0.26)), darkMat);
      cam.position.y = -0.10;
      const lens = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.14, 0.16, 0.26, 24)), silverMat);
      lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.10, 0.20);
      const glass = addMesh(propGroup, makeGeo(disposables, new THREE.CircleGeometry(0.115, 22)), makePhysMat(disposables, { color: 0x0ea5e9, roughness: 0.05, clearcoat: 1.0 }));
      glass.position.set(0, -0.10, 0.335);
      addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.20, 0.11, 0.16)), darkMat).position.y = 0.10;
      break;
    }
    case 'phuonganh': {
      // Graphic Designer: vivid rainbow color palette + glowing drawing tablet
      const tab = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.56, 0.42, 0.045)), darkMat);
      tab.rotation.y = -0.22; tab.position.y = -0.06;
      const scr = addMesh(propGroup, makeGeo(disposables, new THREE.BoxGeometry(0.48, 0.34, 0.055)), makeMat(disposables, { color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.45 }));
      scr.rotation.y = -0.22; scr.position.y = -0.06;
      [0xfacc15, 0x06b6d4, 0x22c55e].forEach((c, idx) => {
        const dot = addMesh(propGroup, makeGeo(disposables, new THREE.SphereGeometry(0.065, 14, 12)), makeMat(disposables, { color: c, roughness: 0.25 }));
        dot.position.set(-0.14 + idx * 0.14, -0.06, 0.04);
      });
      break;
    }
    case 'ducthinh': {
      // Actor: shining golden award trophy star!
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.18, 0.22, 0.12, 20)), darkMat).position.y = -0.36;
      addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.055, 0.09, 0.44, 16)), goldMat).position.y = -0.08;
      const star = addMesh(propGroup, makeGeo(disposables, new THREE.OctahedronGeometry(0.22, 0)), goldMat);
      star.position.y = 0.24;
      break;
    }
    case 'nhatnam': {
      // Farmer: radiant golden rice sheaf tied with red ribbon!
      for (let i = -2; i <= 2; i += 1) {
        const stalk = addMesh(propGroup, makeGeo(disposables, new THREE.CylinderGeometry(0.032, 0.045, 0.78, 10)), makeMat(disposables, { color: 0xfacc15, roughness: 0.48 }));
        stalk.rotation.z = i * 0.14; stalk.position.y = -0.02;
      }
      const tie = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.13, 0.032, 10, 20)), redMat);
      tie.rotation.x = Math.PI / 2; tie.position.y = -0.14;
      break;
    }
    case 'bebong':
    default: {
      // Artisan: glossy blue-and-white hand-painted ceramic vase
      const vasePts = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.18, 0), new THREE.Vector2(0.27, 0.16),
        new THREE.Vector2(0.30, 0.40), new THREE.Vector2(0.20, 0.62), new THREE.Vector2(0.11, 0.74),
        new THREE.Vector2(0.16, 0.84), new THREE.Vector2(0.12, 0.84),
      ];
      const vase = addMesh(propGroup, makeGeo(disposables, new THREE.LatheGeometry(vasePts, 30)), makePhysMat(disposables, { color: 0xf4f9ff, roughness: 0.1, clearcoat: 1.0 }));
      vase.position.y = -0.44;
      const band = addMesh(propGroup, makeGeo(disposables, new THREE.TorusGeometry(0.295, 0.03, 10, 28)), makeMat(disposables, { color: 0x0284c7, roughness: 0.2 }));
      band.rotation.x = Math.PI / 2; band.position.y = -0.04;
      break;
    }
  }

  group.position.set(0, 0, 0);
  return { group, propGroup, disposables };
}
