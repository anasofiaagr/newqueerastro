import { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line, useCursor } from '@react-three/drei';
import {
  CatmullRomCurve3,
  TubeGeometry,
  Vector3,
  MathUtils,
} from 'three';

const cubicEaseOut = (t) => 1 - Math.pow(1 - t, 3);

const Marker = ({ position, index, onSelect, active }) => {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  return (
    <mesh
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={() => onSelect(position, index)}
      scale={hovered || active ? 1.4 : 1}
      userData={{ ariaLabel: `View milestone ${index + 1}` }}
    >
      <sphereGeometry args={[0.15, 32, 32]} />
      <meshStandardMaterial
        color="#60a5fa"
        emissive="#3b82f6"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
};

const Spiral = ({ rotationProgress, zoomedPoint, setZoomedPoint }) => {
  const groupRef = useRef();
  const particlesRef = useRef();
  const { camera, clock } = useThree();
  const animationRef = useRef(null);
  const defaultCameraPosition = useMemo(() => new Vector3(0, 0, 15), []);
  const defaultLookTarget = useMemo(() => new Vector3(0, 0, 0), []);

  const points = useMemo(() => {
    const totalPoints = 400;
    const calculated = [];
    for (let i = 0; i < totalPoints; i += 1) {
      const t = (i / totalPoints) * 8 * Math.PI * 2;
      const r = 5 * (1 - (i / totalPoints) * 0.7);
      const x = Math.cos(t) * r;
      const z = Math.sin(t) * r;
      const y = (i / 50) * 2 - 8;
      calculated.push(new Vector3(x, y, z));
    }
    return calculated;
  }, []);

  const curve = useMemo(() => new CatmullRomCurve3(points), [points]);

  const tubeGeometry = useMemo(() => {
    const geometry = new TubeGeometry(curve, 800, 0.1, 16, false);
    return geometry;
  }, [curve]);

  useEffect(() => () => tubeGeometry.dispose(), [tubeGeometry]);

  const linePoints = useMemo(() => points.map((point) => point.clone()), [points]);

  const markers = useMemo(
    () =>
      points
        .filter((_, idx) => idx % 10 === 0)
        .map((point, idx) => ({
          position: point.toArray(),
          index: idx,
        })),
    [points]
  );

  const particlePositions = useMemo(() => {
    const total = 200;
    const arr = new Float32Array(total * 3);
    for (let i = 0; i < total; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 8 + Math.random() * 6;
      const height = (Math.random() - 0.5) * 20;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = height;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, []);

  useEffect(() => {
    const targetPosition = zoomedPoint
      ? new Vector3(...zoomedPoint.position).add(new Vector3(2, 1, 2))
      : defaultCameraPosition.clone();
    const lookTarget = zoomedPoint
      ? new Vector3(...zoomedPoint.position)
      : defaultLookTarget.clone();

    animationRef.current = {
      start: camera.position.clone(),
      end: targetPosition,
      lookTarget,
      startTime: clock.getElapsedTime(),
      duration: 0.67,
    };
  }, [zoomedPoint, camera, clock, defaultCameraPosition, defaultLookTarget]);

  useFrame((state, delta) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.05;
    }

    if (groupRef.current) {
      const targetRotationY = rotationProgress * Math.PI * 4;
      const targetRotationX = Math.sin(rotationProgress * Math.PI * 2) * 0.3;

      if (!zoomedPoint) {
        groupRef.current.rotation.y = MathUtils.lerp(
          groupRef.current.rotation.y,
          targetRotationY,
          0.08
        );
        groupRef.current.rotation.x = MathUtils.lerp(
          groupRef.current.rotation.x,
          targetRotationX,
          0.08
        );
      }

      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.3;
    }

    if (animationRef.current) {
      const { start, end, lookTarget, startTime, duration } = animationRef.current;
      const elapsed = clock.getElapsedTime() - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = cubicEaseOut(t);
      camera.position.lerpVectors(start, end, eased);
      camera.lookAt(lookTarget);
      if (t >= 1) {
        animationRef.current = null;
      }
    } else if (!zoomedPoint) {
      camera.position.lerp(defaultCameraPosition, 0.05);
      camera.lookAt(defaultLookTarget);
    }
  });

  const handleMarkerSelect = (position, index) => {
    setZoomedPoint({
      position,
      index,
      rotation: rotationProgress * Math.PI * 4,
    });
  };

  return (
    <group ref={groupRef}>
      <mesh geometry={tubeGeometry}>
        <meshStandardMaterial
          color="#a78bfa"
          metalness={0.8}
          roughness={0.2}
          emissive="#7c3aed"
          emissiveIntensity={0.2}
        />
      </mesh>

      <Line
        points={linePoints}
        color="#ec4899"
        lineWidth={2}
        opacity={0.6}
        transparent
      />

      {markers.map((marker) => (
        <Marker
          key={`marker-${marker.index}`}
          position={marker.position}
          index={marker.index}
          onSelect={handleMarkerSelect}
          active={
            !!zoomedPoint &&
            zoomedPoint.position.every((value, idx) => value === marker.position[idx])
          }
        />
      ))}

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={particlePositions}
            count={particlePositions.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.05}
          color="#a78bfa"
          opacity={0.6}
          transparent
          sizeAttenuation
        />
      </points>
    </group>
  );
};

export default Spiral;
