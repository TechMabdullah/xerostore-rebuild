"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type * as THREE from "three";

function LightGlassArtifact() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.16;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.14;
    groupRef.current.position.x = state.pointer.x * 0.25;
    groupRef.current.position.y = state.pointer.y * 0.18;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.55}>
        <mesh scale={1.5}>
          <icosahedronGeometry args={[1.2, 1]} />
          <meshStandardMaterial
            color="#4F46E5"
            wireframe
            transparent
            opacity={0.22}
          />
        </mesh>

        <mesh scale={1.1}>
          <torusKnotGeometry args={[0.72, 0.22, 128, 24]} />
          <meshStandardMaterial
            color="#E0E7FF"
            metalness={0.35}
            roughness={0.22}
          />
        </mesh>
      </Float>
    </group>
  );
}

function HeroFallbackVisual() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div className="absolute right-[6%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,70,229,0.14)_0%,rgba(245,158,11,0.06)_50%,transparent_75%)] blur-2xl" />
      <svg
        viewBox="0 0 400 400"
        className="absolute right-[8%] top-1/2 h-[360px] w-[360px] -translate-y-1/2 animate-[spin_32s_linear_infinite] opacity-30"
        fill="none"
      >
        <circle cx="200" cy="200" r="155" stroke="#4F46E5" strokeWidth="1.2" strokeDasharray="6 10" />
        <polygon points="200,32 346,116 346,284 200,368 54,284 54,116" stroke="#4F46E5" strokeWidth="1" />
        <circle cx="200" cy="200" r="88" stroke="#F59E0B" strokeWidth="1" />
      </svg>
    </div>
  );
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }),
    );
  } catch {
    return false;
  }
}

export default function HeroCanvas() {
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setWebglAvailable(detectWebGL());
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  if (!webglAvailable) return <HeroFallbackVisual />;

  return (
    <WebGLErrorBoundary fallback={<HeroFallbackVisual />}>
      <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} color="#FFFFFF" />
          <pointLight position={[-4, -3, 2]} intensity={1.6} color="#4F46E5" />
          <LightGlassArtifact />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
