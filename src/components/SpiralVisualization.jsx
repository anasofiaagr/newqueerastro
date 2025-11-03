import { Canvas } from '@react-three/fiber';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Spiral from './Spiral.jsx';
import UIOverlay from './UIOverlay.jsx';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const SpiralVisualization = () => {
  const [rotationProgress, setRotationProgress] = useState(0.25);
  const [zoomedPoint, setZoomedPoint] = useState(null);

  const handleScroll = useCallback(
    (event) => {
      if (zoomedPoint) {
        return;
      }

      event.preventDefault();
      setRotationProgress((prev) =>
        clamp(prev + event.deltaY * 0.001, 0, 1)
      );
    },
    [zoomedPoint]
  );

  useEffect(() => {
    window.addEventListener('wheel', handleScroll, { passive: false });
    return () => window.removeEventListener('wheel', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setZoomedPoint(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        className="h-full w-full"
        dpr={[1, 2]}
      >
        <color attach="background" args={["#020617"]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#a78bfa" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#60a5fa" />
        <spotLight
          position={[0, 10, 0]}
          angle={0.3}
          intensity={1}
          color="#ec4899"
          penumbra={0.4}
        />
        <Suspense fallback={null}>
          <Spiral
            rotationProgress={rotationProgress}
            zoomedPoint={zoomedPoint}
            setZoomedPoint={setZoomedPoint}
          />
        </Suspense>
      </Canvas>
      <UIOverlay
        zoomedPoint={zoomedPoint}
        rotationProgress={rotationProgress}
        onClose={() => setZoomedPoint(null)}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
    </div>
  );
};

export default SpiralVisualization;
