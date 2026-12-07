"use client";

import { useMemo } from "react";
import * as THREE from "three";

/** Closet rod world Y — garments hang flush under this. */
export const ROD_Y = 0.78;

/**
 * Closet hanger hooked onto the rod.
 * Hook wraps the pipe; shoulder bar is short and sits inside the neckline.
 */
export function ClosetHanger() {
  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#9c9c96",
        metalness: 0.8,
        roughness: 0.32,
      }),
    [],
  );

  // Hook wraps over the rod cylinder
  const hook = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.055, 0.008),
          new THREE.Vector3(0.012, -0.012, 0.03),
          new THREE.Vector3(0.03, 0.03, 0.018),
          new THREE.Vector3(0.032, 0.046, 0),
          new THREE.Vector3(0.022, 0.032, -0.03),
          new THREE.Vector3(0.006, 0.004, -0.032),
          new THREE.Vector3(0, -0.028, -0.01),
        ]),
        56,
        0.0058,
        8,
        false,
      ),
    [],
  );

  // Short shoulder — mostly hidden under the hoodie neckline
  const shoulder = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.22, -0.062, 0),
          new THREE.Vector3(0, -0.048, 0.005),
          new THREE.Vector3(0.22, -0.062, 0),
        ]),
        28,
        0.005,
        6,
        false,
      ),
    [],
  );

  return (
    <group position={[0, ROD_Y, 0]}>
      <mesh geometry={hook} material={metal} />
      <mesh geometry={shoulder} material={metal} />
    </group>
  );
}
