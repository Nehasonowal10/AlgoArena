import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NeuralBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;
    let pulse={
        active: false,
        x: 0,
        y: 0,
        radius: 0,
    };

    window.addEventListener("click", (event) => {
  pulse.active = true;
  pulse.radius = 0;

  pulse.x = (event.clientX / window.innerWidth) * 2 - 1;
  pulse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});


    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 30;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    renderer.domElement.style.pointerEvents = "none";

    mountRef.current.appendChild(renderer.domElement);

    // 🌌 PARTICLES
    const geometry = new THREE.BufferGeometry();
    const count = 500;

    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 100;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: 1,
      color: 0xffffff,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 🔗 SAFE CONNECTIONS
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x8888ff,
      transparent: true,
      opacity: 0.2,
    });

    const linePositions = [];
    const positionsArray = geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      for (let j = 1; j <= 3; j++) {
        const neighbor = (i + j) % count;

        linePositions.push(
          positionsArray[i * 3],
          positionsArray[i * 3 + 1],
          positionsArray[i * 3 + 2],

          positionsArray[neighbor * 3],
          positionsArray[neighbor * 3 + 1],
          positionsArray[neighbor * 3 + 2]
        );
      }
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // 🎬 Animation
    const animate = () => {
  requestAnimationFrame(animate);

  particles.rotation.y += 0.002;
  particles.rotation.x += 0.001;
  lines.rotation.y += 0.002;

  // ⚡ Pulse effect
  if (pulse.active) {
    pulse.radius += 0.5;

    const positionsArray = geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const x = positionsArray[i * 3];
      const y = positionsArray[i * 3 + 1];

      const dist = Math.sqrt(x * x + y * y);

      if (dist < pulse.radius && dist > pulse.radius - 2) {
        positionsArray[i * 3] += (Math.random() - 0.5) * 0.5;
        positionsArray[i * 3 + 1] += (Math.random() - 0.5) * 0.5;
      }
    }

    geometry.attributes.position.needsUpdate = true;

    if (pulse.radius > 50) {
      pulse.active = false;
    }
  }

  renderer.render(scene, camera);
};
    animate();

    // Cleanup
    return () => {
      window.removeEventListener("click", () => {});
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />;
}