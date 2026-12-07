"use client";

import { useLoader } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { ROD_Y } from "@/components/closet-hanger";

type Props = {
  imageUrl: string;
  imageBackUrl?: string | null;
  backColor?: string;
};

const TARGET_H = 1.42;

type Prepared = {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
};

function imageSize(image: CanvasImageSource) {
  const w =
    "naturalWidth" in image
      ? Number(image.naturalWidth) || Number(image.width)
      : Number((image as HTMLCanvasElement).width) || 512;
  const h =
    "naturalHeight" in image
      ? Number(image.naturalHeight) || Number(image.height)
      : Number((image as HTMLCanvasElement).height) || 512;
  return { w, h };
}

/**
 * Studio cutout that keeps collars / neck labels intact.
 * Hanger wire is removed only if connected to the top image edge.
 */
function cutoutGarment(source: THREE.Texture): Prepared {
  const image = source.image as CanvasImageSource | undefined;
  const empty = () => {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 8;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { texture: t, width: TARGET_H * 0.9, height: TARGET_H };
  };
  if (!image) return empty();

  const { w, h } = imageSize(image);
  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const sctx = src.getContext("2d", { willReadFrequently: true });
  if (!sctx) return empty();
  sctx.drawImage(image, 0, 0);

  const frame = sctx.getImageData(0, 0, w, h);
  const data = frame.data;
  const original = new Uint8ClampedArray(data);
  const n = w * h;

  const brightnessAt = (idx: number) => {
    const i = idx * 4;
    return (original[i] + original[i + 1] + original[i + 2]) / 3;
  };
  const chromaAt = (idx: number) => {
    const i = idx * 4;
    return (
      Math.max(original[i], original[i + 1], original[i + 2]) -
      Math.min(original[i], original[i + 1], original[i + 2])
    );
  };

  // Strict studio white only — cream fabric / neck tape must survive
  const isBackdrop = (idx: number) => {
    const bright = brightnessAt(idx);
    const chroma = chromaAt(idx);
    return bright >= 252 && chroma <= 5;
  };

  // Gray hanger metal (not black fabric, not green collar)
  const isTopHangerMetal = (idx: number, y: number) => {
    if (y > h * 0.16) return false;
    const bright = brightnessAt(idx);
    const chroma = chromaAt(idx);
    if (chroma > 22) return false;
    if (bright < 70 || bright > 175) return false;
    return true;
  };

  const cleared = new Uint8Array(n);
  const q = new Int32Array(n);
  let qh = 0;
  let qt = 0;

  const push = (idx: number) => {
    if (cleared[idx]) return;
    cleared[idx] = 1;
    q[qt++] = idx;
  };

  // 1) White backdrop from all borders
  for (let x = 0; x < w; x++) {
    const top = x;
    const bot = (h - 1) * w + x;
    if (isBackdrop(top)) push(top);
    if (isBackdrop(bot)) push(bot);
  }
  for (let y = 0; y < h; y++) {
    const left = y * w;
    const right = y * w + (w - 1);
    if (isBackdrop(left)) push(left);
    if (isBackdrop(right)) push(right);
  }

  // 2) Hanger metal only from the TOP edge (won't eat collar interior)
  for (let x = 0; x < w; x++) {
    if (isTopHangerMetal(x, 0)) push(x);
  }

  while (qh < qt) {
    const idx = q[qh++];
    const x = idx % w;
    const y = (idx / w) | 0;
    const neigh = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ] as const;
    for (const [nx, ny] of neigh) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (cleared[ni]) continue;
      // White can spread everywhere; metal only while still in top band
      if (isBackdrop(ni) || isTopHangerMetal(ni, ny)) push(ni);
    }
  }

  for (let i = 0; i < n; i++) {
    data[i * 4 + 3] = cleared[i] ? 0 : 255;
  }

  // Wipe thin hanger stem above the collar (rows that are only a narrow spike)
  {
    const maxScan = Math.floor(h * 0.22);
    for (let y = 0; y < maxScan; y++) {
      let minX = w;
      let maxX = 0;
      let count = 0;
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] < 16) continue;
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
      if (count === 0) continue;
      const span = maxX - minX + 1;
      if (span < w * 0.11) {
        for (let x = 0; x < w; x++) data[(y * w + x) * 4 + 3] = 0;
        continue;
      }
      break;
    }
  }

  // Heal collar / neck-label edges chewed by white flood through the neck hole
  {
    const grow = new Uint8Array(n);
    const radius = 3;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (data[idx * 4 + 3] < 16) continue;
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            grow[ny * w + nx] = 1;
          }
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (!grow[i] || data[i * 4 + 3] >= 16) continue;
      // Only reclaim near-fabric pixels (not pure studio white far outside)
      const bright = brightnessAt(i);
      const chroma = chromaAt(i);
      if (bright >= 250 && chroma <= 6) continue;
      const p = i * 4;
      data[p] = original[p];
      data[p + 1] = original[p + 1];
      data[p + 2] = original[p + 2];
      data[p + 3] = 255;
    }
  }

  // Re-wipe hanger spike in case heal brought a stub back
  {
    const maxScan = Math.floor(h * 0.18);
    for (let y = 0; y < maxScan; y++) {
      let minX = w;
      let maxX = 0;
      let count = 0;
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] < 16) continue;
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
      if (count === 0) continue;
      if (maxX - minX + 1 < w * 0.11) {
        for (let x = 0; x < w; x++) data[(y * w + x) * 4 + 3] = 0;
        continue;
      }
      break;
    }
  }

  sctx.putImageData(frame, 0, 0);

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 16) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX <= minX || maxY <= minY) {
    const t = new THREE.CanvasTexture(src);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return { texture: t, width: TARGET_H * 0.9, height: TARGET_H };
  }

  const pad = Math.max(1, Math.round(Math.min(w, h) * 0.008));
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  const out = document.createElement("canvas");
  out.width = cropW;
  out.height = cropH;
  const octx = out.getContext("2d");
  if (!octx) return empty();
  octx.drawImage(src, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

  const texture = new THREE.CanvasTexture(out);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const aspect = cropW / cropH;
  const width = TARGET_H * THREE.MathUtils.clamp(aspect, 0.78, 0.96);
  return { texture, width, height: TARGET_H };
}

function bodyPuff(nx: number, ny: number) {
  const torso = (1 - nx * nx) * (1 - ny * ny) * 0.1;
  const sleeve = Math.max(0, Math.abs(nx) - 0.3) * (1 - Math.abs(ny)) * 0.05;
  const hem = Math.max(0, -ny) * 0.025;
  return torso + sleeve + hem;
}

/** Puffed face — baseZ pushes the shell away from center for real thickness. */
function createShell(width: number, height: number, baseZ: number) {
  const geo = new THREE.PlaneGeometry(width, height, 32, 40);
  const pos = geo.attributes.position;
  const sign = Math.sign(baseZ) || 1;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width / 2);
    const ny = y / (height / 2);
    pos.setZ(i, baseZ + sign * bodyPuff(nx, ny));
  }
  geo.computeVertexNormals();
  return geo;
}

/** Flat cutout slab used to fill volume between front and back. */
function createCoreSlab(width: number, height: number) {
  const geo = new THREE.PlaneGeometry(width, height, 20, 24);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width / 2);
    const ny = y / (height / 2);
    pos.setZ(i, bodyPuff(nx, ny) * 0.35);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Volumetric hang — stacked cutout shells so 360° reads as cloth, not paper.
 */
export function PhotoHangingGarment({
  imageUrl,
  imageBackUrl,
  backColor = "#111111",
}: Props) {
  const urls = useMemo(
    () => [imageUrl, imageBackUrl || imageUrl] as [string, string],
    [imageUrl, imageBackUrl],
  );
  const [frontRaw, backRaw] = useLoader(THREE.TextureLoader, urls);

  const front = useMemo(() => cutoutGarment(frontRaw), [frontRaw]);
  const back = useMemo(() => {
    if (!imageBackUrl) {
      const img = front.texture.image as HTMLCanvasElement | undefined;
      if (!img || !("getContext" in img)) return front;
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      if (!ctx) return front;
      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, c.width, c.height);
      const d = frame.data;
      const hex = backColor.replace("#", "");
      const r = parseInt(hex.slice(0, 2), 16) || 17;
      const g = parseInt(hex.slice(2, 4), 16) || 17;
      const b = parseInt(hex.slice(4, 6), 16) || 17;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 16) continue;
        d[i] = r;
        d[i + 1] = g;
        d[i + 2] = b;
      }
      ctx.putImageData(frame, 0, 0);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      return { texture: t, width: front.width, height: front.height };
    }
    return cutoutGarment(backRaw);
  }, [imageBackUrl, backRaw, front, backColor]);

  const width = Math.max(front.width, back.width);
  const height = Math.max(front.height, back.height);
  const frontGeo = useMemo(() => createShell(width, height, 0.09), [width, height]);
  const backGeo = useMemo(() => createShell(width, height, 0.09), [width, height]);
  const coreGeo = useMemo(
    () => createCoreSlab(width * 0.995, height * 0.995),
    [width, height],
  );

  // Depth stack so a side view shows solid cloth, not a paper line
  const coreOffsets = useMemo(() => [-0.07, -0.045, -0.02, 0.02, 0.045, 0.07], []);

  useLayoutEffect(() => {
    return () => {
      front.texture.dispose();
      if (back.texture !== front.texture) back.texture.dispose();
      frontGeo.dispose();
      backGeo.dispose();
      coreGeo.dispose();
    };
  }, [front, back, frontGeo, backGeo, coreGeo]);

  const frontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: front.texture,
        roughness: 0.84,
        metalness: 0,
        transparent: true,
        alphaTest: 0.12,
        side: THREE.FrontSide,
        depthWrite: true,
      }),
    [front.texture],
  );

  const backMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: back.texture,
        roughness: 0.84,
        metalness: 0,
        transparent: true,
        alphaTest: 0.12,
        side: THREE.FrontSide,
        depthWrite: true,
      }),
    [back.texture],
  );

  const coreMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: front.texture,
        color: new THREE.Color(backColor).multiplyScalar(0.85),
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        alphaTest: 0.18,
        side: THREE.DoubleSide,
        depthWrite: true,
      }),
    [front.texture, backColor],
  );

  const centerY = ROD_Y - 0.03 - height / 2;

  return (
    <group position={[0, centerY, 0.01]}>
      {coreOffsets.map((z) => (
        <mesh
          key={z}
          geometry={coreGeo}
          material={coreMat}
          position={[0, 0, z]}
        />
      ))}
      <mesh geometry={frontGeo} material={frontMat} />
      <mesh geometry={backGeo} material={backMat} rotation={[0, Math.PI, 0]} />
    </group>
  );
}
