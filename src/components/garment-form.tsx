"use client";

import { useGLTF } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

type Props = {
  categoryId: string;
  color: string;
  /** Optional photoreal GLB (Instagram-style assets). */
  modelUrl?: string | null;
};

function useFabricMaterial(categoryId: string, color: string) {
  const pack = categoryId === "t-shirt" ? "jersey" : "wool";

  const material = useMemo(() => {
    const soft = categoryId === "t-shirt";
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: soft ? 0.7 : 0.84,
      metalness: 0,
      sheen: 1,
      sheenRoughness: soft ? 0.5 : 0.72,
      sheenColor: new THREE.Color(color).offsetHSL(0, -0.05, 0.12),
      clearcoat: 0.03,
      clearcoatRoughness: 0.9,
      envMapIntensity: 0.4,
      side: THREE.DoubleSide,
    });
  }, [categoryId, color]);

  useLayoutEffect(() => {
    material.color.set(color);
    material.sheenColor.set(color).offsetHSL(0, -0.05, 0.12);
  }, [color, material]);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let cancelled = false;

    Promise.all([
      loader.loadAsync(`/textures/${pack}/nor.jpg`),
      loader.loadAsync(`/textures/${pack}/rough.jpg`),
    ])
      .then(([nor, rough]) => {
        if (cancelled) {
          nor.dispose();
          rough.dispose();
          return;
        }
        for (const tex of [nor, rough]) {
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(1.8, 2.2);
          tex.colorSpace = THREE.NoColorSpace;
          tex.anisotropy = 8;
        }
        material.normalMap = nor;
        material.roughnessMap = rough;
        material.normalScale = new THREE.Vector2(1.1, 1.1);
        material.needsUpdate = true;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      material.normalMap?.dispose();
      material.roughnessMap?.dispose();
      material.normalMap = null;
      material.roughnessMap = null;
    };
  }, [material, pack]);

  return material;
}

function createBodyGeometry(categoryId: string) {
  const isTee = categoryId === "t-shirt";
  const isPolar = categoryId === "polar";

  const w = isTee ? 0.32 : 0.38;
  const h = isTee ? 0.7 : isPolar ? 0.82 : 0.88;
  const sleeveReach = isTee ? 0.5 : 0.58;
  const sleeveLen = isTee ? 0.22 : 0.4;
  const neck = isTee ? 0.11 : 0.09;

  const shape = new THREE.Shape();
  // Neck left → left shoulder → left sleeve hang → left side → hem → right → sleeve → shoulder → neck
  shape.moveTo(-neck, 0.02);
  shape.bezierCurveTo(-neck * 0.4, -0.04, neck * 0.4, -0.04, neck, 0.02);
  shape.lineTo(w * 0.42, 0.04);
  // right sleeve outer
  shape.bezierCurveTo(
    sleeveReach * 0.7,
    0.06,
    sleeveReach,
    sleeveLen * 0.25,
    sleeveReach + 0.02,
    sleeveLen,
  );
  shape.lineTo(sleeveReach - 0.06, sleeveLen + 0.02);
  shape.bezierCurveTo(
    w * 0.95,
    sleeveLen * 0.55,
    w,
    h * 0.35,
    w * 0.98,
    h,
  );
  shape.lineTo(-w * 0.98, h);
  shape.bezierCurveTo(
    -w,
    h * 0.35,
    -w * 0.95,
    sleeveLen * 0.55,
    -(sleeveReach - 0.06),
    sleeveLen + 0.02,
  );
  shape.lineTo(-(sleeveReach + 0.02), sleeveLen);
  shape.bezierCurveTo(
    -sleeveReach,
    sleeveLen * 0.25,
    -sleeveReach * 0.7,
    0.06,
    -w * 0.42,
    0.04,
  );
  shape.lineTo(-neck, 0.02);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: isTee ? 0.1 : 0.16,
    bevelEnabled: true,
    bevelThickness: isTee ? 0.02 : 0.035,
    bevelSize: isTee ? 0.02 : 0.03,
    bevelSegments: 4,
    curveSegments: 24,
  });

  // Shape grows +Y from neck; flip so garment hangs downward.
  geo.scale(1, -1, 1);
  geo.translate(0, 0, -((isTee ? 0.1 : 0.16) / 2));
  geo.computeVertexNormals();

  // Soften with light noise wrinkles on front/back
  const pos = geo.attributes.position;
  const normal = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const wrinkle =
      Math.sin(y * 18 + x * 7) * 0.004 + Math.sin(y * 9 - x * 11) * 0.003;
    pos.setXYZ(
      i,
      pos.getX(i) + normal.getX(i) * wrinkle,
      pos.getY(i) + normal.getY(i) * wrinkle * 0.4,
      pos.getZ(i) + normal.getZ(i) * wrinkle,
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createSleeveTube(
  side: 1 | -1,
  categoryId: string,
): THREE.TubeGeometry {
  const isTee = categoryId === "t-shirt";
  const reach = isTee ? 0.48 : 0.56;
  const drop = isTee ? 0.28 : 0.48;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.28, -0.02, 0.01),
    new THREE.Vector3(side * (reach * 0.55), -0.06, 0.03),
    new THREE.Vector3(side * reach, -drop * 0.45, 0.02),
    new THREE.Vector3(side * (reach - 0.04), -drop, 0.01),
  ]);
  return new THREE.TubeGeometry(
    curve,
    28,
    isTee ? 0.055 : 0.07,
    12,
    false,
  );
}

export function WireHanger() {
  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#bcbcb6",
        metalness: 1,
        roughness: 0.18,
        envMapIntensity: 1.6,
      }),
    [],
  );

  const parts = useMemo(() => {
    const hook = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.01, 0.06, 0.02),
        new THREE.Vector3(0.05, 0.1, 0.01),
        new THREE.Vector3(0.07, 0.08, -0.02),
        new THREE.Vector3(0.03, 0.05, -0.03),
        new THREE.Vector3(0, 0.04, -0.01),
      ]),
      40,
      0.007,
      8,
      false,
    );
    const shoulder = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, -0.04, 0),
        new THREE.Vector3(-0.15, 0.03, 0.01),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.15, 0.03, 0.01),
        new THREE.Vector3(0.3, -0.04, 0),
      ]),
      48,
      0.0065,
      8,
      false,
    );
    const cross = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, -0.04, 0),
        new THREE.Vector3(-0.18, -0.18, 0.01),
        new THREE.Vector3(0, -0.22, 0),
        new THREE.Vector3(0.18, -0.18, 0.01),
        new THREE.Vector3(0.3, -0.04, 0),
      ]),
      40,
      0.006,
      8,
      false,
    );
    return { hook, shoulder, cross };
  }, []);

  return (
    <group position={[0, 1.22, 0]}>
      <mesh geometry={parts.hook} material={metal} castShadow />
      <mesh geometry={parts.shoulder} material={metal} castShadow />
      <mesh geometry={parts.cross} material={metal} castShadow />
    </group>
  );
}

function GlbGarment({ url, color }: { url: string; color: string }) {
  const { scene } = useGLTF(url);
  const fitted = useMemo(() => {
    const root = scene.clone(true);
    const tint = new THREE.Color(color);

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const source = Array.isArray(mesh.material)
        ? mesh.material
        : mesh.material
          ? [mesh.material]
          : [];
      const next = source.map((raw) => {
        const m = raw.clone();
        if ("color" in m && m.color instanceof THREE.Color) {
          // Keep texture luminance, push hue/tint toward product color.
          m.color.lerp(tint, 0.72);
        }
        if ("envMapIntensity" in m) {
          (m as THREE.MeshStandardMaterial).envMapIntensity = 0.75;
        }
        return m;
      });
      mesh.material = next.length === 1 ? next[0] : next;
    });

    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = size.y > 0.001 ? 1.05 / size.y : 1;
    root.scale.setScalar(s);
    // Hang from top under the wire hanger
    root.position.set(-center.x * s, -box.max.y * s + 1.05, -center.z * s);
    return root;
  }, [color, scene]);

  return <primitive object={fitted} />;
}

function ProceduralGarment({
  categoryId,
  color,
}: {
  categoryId: string;
  color: string;
}) {
  const material = useFabricMaterial(categoryId, color);
  const body = useMemo(() => createBodyGeometry(categoryId), [categoryId]);
  const leftSleeve = useMemo(
    () => createSleeveTube(-1, categoryId),
    [categoryId],
  );
  const rightSleeve = useMemo(
    () => createSleeveTube(1, categoryId),
    [categoryId],
  );

  const isPolar = categoryId === "polar";
  const isKazak = categoryId === "kazak";
  const isTee = categoryId === "t-shirt";

  return (
    <group>
      <WireHanger />
      <group position={[0, 0.95, 0]}>
        <mesh geometry={body} material={material} castShadow receiveShadow />
        <mesh
          geometry={leftSleeve}
          material={material}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={rightSleeve}
          material={material}
          castShadow
          receiveShadow
        />

        <mesh
          position={[0, isKazak ? 0.01 : 0.005, 0.02]}
          material={material}
          castShadow
        >
          <torusGeometry
            args={[
              isTee ? 0.1 : 0.085,
              isKazak ? 0.05 : 0.025,
              12,
              28,
              Math.PI * 1.3,
            ]}
          />
        </mesh>

        {isPolar ? (
          <mesh
            position={[0, 0.02, -0.08]}
            rotation={[0.55, 0, 0]}
            material={material}
            castShadow
          >
            <sphereGeometry
              args={[0.16, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]}
            />
          </mesh>
        ) : null}

        <mesh
          position={[0, isTee ? -0.7 : -0.86, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={material}
          castShadow
        >
          <torusGeometry args={[isTee ? 0.3 : 0.34, 0.028, 10, 28]} />
        </mesh>
      </group>
    </group>
  );
}

export function GarmentForm({ categoryId, color, modelUrl }: Props) {
  if (modelUrl) {
    return (
      <group>
        <WireHanger />
        <GlbGarment url={modelUrl} color={color} />
      </group>
    );
  }

  return <ProceduralGarment categoryId={categoryId} color={color} />;
}

useGLTF.preload("/models/jumper.glb");
useGLTF.preload("/models/jacket.glb");
useGLTF.preload("/models/tshirt.glb");
useGLTF.preload("/models/tshirt-alt.glb");
