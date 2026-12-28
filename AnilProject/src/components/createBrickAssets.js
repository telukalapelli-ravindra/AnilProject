import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Classic Indian kiln-fired rectangular brick: 230 × 75 × 110 mm
export const BRICK_DIMS = {
  length: 2.3, // X (broad front face width)
  height: 0.75, // Y (broad front face height)
  width: 1.1, // Z (depth / bed width)
  bevel: 0.044,
};

// Subtle organic hand-moulded clay imperfection on vertex positions
function applyOrganicClayWarp(geometry) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const warpX = Math.sin(y * 7.2 + z * 5.4) * 0.006 + Math.cos(z * 11.3) * 0.003;
    const warpY = Math.sin(x * 5.1 + z * 8.4) * 0.0065 + Math.cos(x * 9.7) * 0.003;
    const warpZ = Math.sin(x * 6.3 + y * 9.1) * 0.0055 + Math.cos(y * 12.1) * 0.0025;
    pos.setXYZ(i, x + warpX, y + warpY, z + warpZ);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

// Re-project clean physical box UVs so front/top/side clay grain stays crisp and unstretched
function applyPhysicalBoxUVs(geometry, tileScale = 1.0) {
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const uvs = new Float32Array(pos.count * 2);
  const { length, height, width } = BRICK_DIMS;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    let u;
    let v;
    if (nz >= nx && nz >= ny) {
      // Front / back broad stretcher face (X × Y)
      u = (x / length + 0.5) * tileScale;
      v = (y / height + 0.5) * tileScale;
    } else if (ny >= nx && ny >= nz) {
      // Top / bottom bed face (X × Z)
      u = (x / length + 0.5) * tileScale;
      v = (z / width + 0.5) * tileScale;
    } else {
      // Left / right header end face (Z × Y)
      u = (z / width + 0.5) * tileScale * 0.55;
      v = (y / height + 0.5) * tileScale;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

// Derive real tangent-space Sobel normal map + dry matte clay roughness map from a photograph
function derivePBRMapsFromImage(img, normalStrength = 2.6, minRough = 0.84, maxRough = 0.98) {
  const maxW = 1024;
  const scale = Math.min(1, maxW / Math.max(img.naturalWidth || maxW, 1));
  const w = Math.max(64, Math.round((img.naturalWidth || 1024) * scale));
  const h = Math.max(64, Math.round((img.naturalHeight || 576) * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sCtx = srcCanvas.getContext('2d');
  sCtx.drawImage(img, 0, 0, w, h);
  const srcData = sCtx.getImageData(0, 0, w, h).data;

  // Luminance height buffer
  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < srcData.length; i += 4, p++) {
    lum[p] = (srcData[i] * 0.299 + srcData[i + 1] * 0.587 + srcData[i + 2] * 0.114) / 255;
  }

  const normCanvas = document.createElement('canvas');
  normCanvas.width = w;
  normCanvas.height = h;
  const nCtx = normCanvas.getContext('2d');
  const nImg = nCtx.createImageData(w, h);
  const nData = nImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(w, h);
  const rData = rImg.data;

  const sample = (x, y) => {
    const cx = x < 0 ? 0 : x >= w ? w - 1 : x;
    const cy = y < 0 ? 0 : y >= h ? h - 1 : y;
    return lum[cy * w + cx];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // 3×3 Sobel gradient
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      nData[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;

      // Dark pores/scorch are rougher, raised worn grit slightly less matte
      const c = lum[y * w + x];
      const rough = minRough + (1 - c) * (maxRough - minRough);
      const rb = Math.round(Math.min(1, Math.max(0, rough)) * 255);
      rData[idx] = rb;
      rData[idx + 1] = rb;
      rData[idx + 2] = rb;
      rData[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.ClampToEdgeWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = 4;

  return { normalMap, roughnessMap };
}

// Soft feathered alpha mask so the top-face frog photograph melts invisibly onto the bevelled brick body
function createFeatheredRectAlpha(w = 512, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  const edgeX = Math.round(w * 0.085);
  const edgeY = Math.round(h * 0.11);

  const top = ctx.createLinearGradient(0, 0, 0, edgeY);
  top.addColorStop(0, '#000000');
  top.addColorStop(1, '#ffffff');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, edgeY);

  const bot = ctx.createLinearGradient(0, h - edgeY, 0, h);
  bot.addColorStop(0, '#ffffff');
  bot.addColorStop(1, '#000000');
  ctx.fillStyle = bot;
  ctx.fillRect(0, h - edgeY, w, edgeY);

  ctx.globalCompositeOperation = 'multiply';

  const left = ctx.createLinearGradient(0, 0, edgeX, 0);
  left.addColorStop(0, '#000000');
  left.addColorStop(1, '#ffffff');
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, edgeX, h);

  const right = ctx.createLinearGradient(w - edgeX, 0, w, 0);
  right.addColorStop(0, '#ffffff');
  right.addColorStop(1, '#000000');
  ctx.fillStyle = right;
  ctx.fillRect(w - edgeX, 0, edgeX, h);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 2;
  return tex;
}

export function createBrickAssets() {
  const { length, height, width, bevel } = BRICK_DIMS;
  let disposed = false;

  const brickGeo = new RoundedBoxGeometry(length, height, width, 6, bevel);
  applyOrganicClayWarp(brickGeo);
  applyPhysicalBoxUVs(brickGeo, 1.0);

  // Instant rich terracotta clay base while photo PBR textures decode (~15ms locally)
  const clayMat = new THREE.MeshStandardMaterial({
    color: '#b45c43',
    roughness: 0.94,
    metalness: 0.0,
    normalScale: new THREE.Vector2(1.4, 1.4),
  });

  const brickMesh = new THREE.Mesh(brickGeo, clayMat);
  const brickGroup = new THREE.Group();
  brickGroup.add(brickMesh);

  // Seamless flush feathered top bed face for the real moulded frog photo (zero protruding bars)
  const frogPlaneGeo = new THREE.PlaneGeometry(length - bevel * 0.9, width - bevel * 0.9);
  const frogAlpha = createFeatheredRectAlpha(512, 256);
  const frogMat = new THREE.MeshStandardMaterial({
    color: '#b45c43',
    alphaMap: frogAlpha,
    transparent: true,
    opacity: 0,
    roughness: 0.96,
    metalness: 0.0,
    normalScale: new THREE.Vector2(1.85, 1.85),
    depthWrite: false,
  });
  const frogMesh = new THREE.Mesh(frogPlaneGeo, frogMat);
  frogMesh.rotation.x = -Math.PI / 2;
  frogMesh.position.y = height / 2 + 0.0085;
  brickGroup.add(frogMesh);

  const dynamicTextures = [frogAlpha];
  const loader = new THREE.TextureLoader();

  const frontUrl = `${import.meta.env.BASE_URL}images/brick-front.jpg`;
  const frogUrl = `${import.meta.env.BASE_URL}images/brick-top-frog.jpg`;

  loader.load(frontUrl, (albedo) => {
    if (disposed) {
      albedo.dispose();
      return;
    }
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.wrapS = THREE.ClampToEdgeWrapping;
    albedo.wrapT = THREE.ClampToEdgeWrapping;
    albedo.anisotropy = 8;

    const { normalMap, roughnessMap } = derivePBRMapsFromImage(albedo.image, 2.8, 0.85, 0.98);
    dynamicTextures.push(albedo, normalMap, roughnessMap);

    clayMat.color.set('#ffffff');
    clayMat.map = albedo;
    clayMat.normalMap = normalMap;
    clayMat.roughnessMap = roughnessMap;
    clayMat.needsUpdate = true;
  });

  loader.load(frogUrl, (albedo) => {
    if (disposed) {
      albedo.dispose();
      return;
    }
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.wrapS = THREE.ClampToEdgeWrapping;
    albedo.wrapT = THREE.ClampToEdgeWrapping;
    albedo.anisotropy = 8;

    const { normalMap, roughnessMap } = derivePBRMapsFromImage(albedo.image, 3.2, 0.88, 0.99);
    dynamicTextures.push(albedo, normalMap, roughnessMap);

    frogMat.color.set('#ffffff');
    frogMat.map = albedo;
    frogMat.normalMap = normalMap;
    frogMat.roughnessMap = roughnessMap;
    frogMat.opacity = 1;
    frogMat.needsUpdate = true;
  });

  const dispose = () => {
    disposed = true;
    brickGeo.dispose();
    frogPlaneGeo.dispose();
    clayMat.dispose();
    frogMat.dispose();
    dynamicTextures.forEach((t) => t.dispose());
  };

  return { brickGroup, dims: BRICK_DIMS, dispose };
}
