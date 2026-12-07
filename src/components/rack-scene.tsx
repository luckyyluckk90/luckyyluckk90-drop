"use client";

import { Canvas, ThreeEvent, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { GarmentForm } from "@/components/garment-form";
import { PhotoHangingGarment } from "@/components/photo-hanging-garment";
import type { Product } from "@/lib/product";

type SceneProps = {
  products: Product[];
  hoveredId: string | null;
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
  rotateY: number;
  onDragRotate: (delta: number) => void;
};

/** Closet spacing — three jerseys side by side. */
const SLOT = 1.12;
/** Slight off-white so white fabric (hoods) still reads as cloth. */
const SCENE_BG = "#f2f2f0";

function GarmentItem({
  product,
  index,
  count,
  hovered,
  active,
  inspect,
  rotateY,
  onHover,
  onSelect,
  onDragRotate,
}: {
  product: Product;
  index: number;
  count: number;
  hovered: boolean;
  active: boolean;
  inspect: boolean;
  rotateY: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
  onDragRotate: (delta: number) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const drag = useRef({ x: 0, active: false });
  const xBase = (index - (count - 1) / 2) * SLOT;

  useFrame((_, dt) => {
    if (!group.current) return;
    const k = 1 - Math.exp(-dt * 4.8);

    let tx = xBase;
    let ty = 0;
    let tz = 0;
    let s = 1;
    // Closet idle: mild angle, full width readable
    let ry = 0.06;

    if (inspect && active) {
      tx = 0;
      ty = -0.06;
      tz = 0.15;
      s = 0.95;
      ry = rotateY;
    } else if (inspect && !active) {
      tx = xBase * 1.05;
      ty = -0.04;
      tz = -0.45;
      s = 0.88;
      ry = 0.06;
    } else if (hovered) {
      tx = xBase;
      ty = 0.01;
      tz = 0.3;
      s = 1.04;
      ry = 0;
    }

    group.current.position.x = THREE.MathUtils.lerp(
      group.current.position.x,
      tx,
      k,
    );
    group.current.position.y = THREE.MathUtils.lerp(
      group.current.position.y,
      ty,
      k,
    );
    group.current.position.z = THREE.MathUtils.lerp(
      group.current.position.z,
      tz,
      k,
    );
    const sc = THREE.MathUtils.lerp(group.current.scale.x, s, k);
    group.current.scale.setScalar(sc);
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      ry,
      inspect && active ? 1 - Math.exp(-dt * 14) : k,
    );
  });

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!(inspect && active)) return;
    e.stopPropagation();
    drag.current = { x: e.clientX, active: true };
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    e.stopPropagation();
    const delta = e.clientX - drag.current.x;
    drag.current.x = e.clientX;
    onDragRotate(delta * 0.014);
  };

  const onPointerUp = () => {
    drag.current.active = false;
  };

  return (
    <group
      ref={group}
      position={[xBase, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!inspect) onHover(product.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (!inspect) onHover(null);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(product.id);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <Suspense fallback={null}>
        {product.imageUrl ? (
          <PhotoHangingGarment
            imageUrl={product.imageUrl}
            imageBackUrl={product.imageBackUrl}
            backColor={product.accentColor}
          />
        ) : (
          <GarmentForm
            categoryId={product.categoryId}
            color={product.accentColor}
            modelUrl={product.modelUrl}
          />
        )}
      </Suspense>
    </group>
  );
}

function SceneContent({
  products,
  hoveredId,
  activeId,
  onHover,
  onSelect,
  rotateY,
  onDragRotate,
}: SceneProps) {
  const sceneWidth = Math.max(5.2, products.length * SLOT + 1.6);
  const inspect = activeId !== null;
  const [panX, setPanX] = useState(0);
  const panDrag = useRef<{ x: number; active: boolean } | null>(null);

  useFrame((state) => {
    const cam = state.camera;
    const targetX = inspect ? 0 : panX;
    const targetZ = inspect ? 5.9 : 5.5;
    const targetY = inspect ? 0.08 : 0.05;
    const k = 0.09;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, targetX, k);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, targetY, k);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, k);
    cam.lookAt(inspect ? 0 : targetX * 0.08, inspect ? 0.05 : 0.02, 0);
  });

  return (
    <>
      <color attach="background" args={[SCENE_BG]} />

      <ambientLight intensity={0.95} />
      <directionalLight position={[2.4, 4.2, 3.2]} intensity={1.05} />
      <directionalLight position={[-2.8, 2.2, 1.6]} intensity={0.45} />
      <hemisphereLight args={["#ffffff", "#e8e4dc", 0.35]} />

      <group
        onPointerDown={(e) => {
          if (inspect) return;
          panDrag.current = { x: e.clientX, active: true };
        }}
        onPointerMove={(e) => {
          if (!panDrag.current?.active || inspect) return;
          const dx = e.clientX - panDrag.current.x;
          panDrag.current.x = e.clientX;
          const span = Math.max(0, ((products.length - 1) * SLOT) / 2);
          setPanX((v) => THREE.MathUtils.clamp(v - dx * 0.009, -span, span));
        }}
        onPointerUp={() => {
          if (panDrag.current) panDrag.current.active = false;
        }}
      >
        {products.map((product, index) => (
          <GarmentItem
            key={product.id}
            product={product}
            index={index}
            count={products.length}
            hovered={hoveredId === product.id}
            active={activeId === product.id}
            inspect={inspect}
            rotateY={rotateY}
            onHover={onHover}
            onSelect={onSelect}
            onDragRotate={onDragRotate}
          />
        ))}
      </group>

      <mesh
        position={[0, 0.35, -1.74]}
        onClick={() => {
          if (inspect) onSelect(null);
        }}
      >
        <planeGeometry args={[sceneWidth + 8, 5.4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

    </>
  );
}

export function RackScene(props: SceneProps) {
  return (
    <Canvas
      className="rack-canvas"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.02, 5.7], fov: 28, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: false,
        toneMapping: THREE.NoToneMapping,
        preserveDrawingBuffer: true,
      }}
      onCreated={({ gl, scene }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        scene.background = new THREE.Color("#f2f2f0");
      }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
