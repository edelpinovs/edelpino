import type { ComponentType } from "react";

/**
 * Optional 3D scene per project slug, shown at the top of its case study.
 * Empty for now. To add one later with React Three Fiber:
 *   1. npm install three @react-three/fiber @react-three/drei
 *   2. Create src/components/scenes/<Slug>Scene.tsx with "use client".
 *   3. Register it here with next/dynamic and ssr: false, for example:
 *        gt2026: dynamic(() => import("./Gt2026Scene"), { ssr: false })
 * Projects without a scene show their cover or screenshots instead.
 */
export const scenes: Partial<Record<string, ComponentType>> = {};
