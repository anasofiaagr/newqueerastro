import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const Card = ({ icon, title, value, subtitle, delay }) => {
  const custom = { delay };

  return (
    <motion.div
      className="relative overflow-hidden rounded-3xl bg-card-glass p-6 shadow-glass transition-transform duration-300 hover:scale-105"
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={{
        hidden: ({ delay: d }) => ({
          opacity: 0,
          y: 50,
          scale: 0.8,
          transition: { delay: d },
        }),
        visible: ({ delay: d }) => ({
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            delay: d,
            type: 'spring',
            stiffness: 100,
            damping: 15,
          },
        }),
      }}
      custom={custom}
    >
      <motion.span
        className="mb-4 block text-4xl"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { rotate: -180, scale: 0 },
          visible: {
            rotate: 0,
            scale: 1,
            transition: { delay: delay + 0.3, type: 'spring', stiffness: 200 },
          },
        }}
      >
        {icon}
      </motion.span>
      <p className="text-sm uppercase tracking-[0.2em] text-purple-200">
        {subtitle}
      </p>
      <h3 className="mt-2 text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 bg-gradient-to-r from-primary-300 via-secondary-400 to-accent-300 bg-clip-text text-3xl font-bold text-transparent">
        {value}
      </p>
      <motion.span
        className="mt-5 block h-px w-full rounded-full bg-gradient-to-r from-primary-300 via-secondary-400 to-accent-300"
        initial={{ width: 0 }}
        animate={{ width: '100%' }}
        transition={{ delay: delay + 0.6, duration: 0.6, ease: 'easeOut' }}
      />
    </motion.div>
  );
};

const UIOverlay = ({ zoomedPoint, rotationProgress, onClose }) => {
  const currentRotation = zoomedPoint
    ? zoomedPoint.rotation
    : rotationProgress * Math.PI * 4;
  const milestoneValue = `${Math.round(currentRotation * 50)}°`;
  const yPosition = zoomedPoint ? zoomedPoint.position[1] : -8;
  const journeyProgress = Math.round(Math.min(Math.max((yPosition + 8) * 6.25, 0), 100));

  const floatingParticles = useMemo(() => {
    if (!zoomedPoint) {
      return [];
    }
    const width = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const height = typeof window !== 'undefined' ? window.innerHeight : 800;

    return Array.from({ length: 8 }).map((_, index) => ({
      id: index,
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      delay: index * 0.1,
    }));
  }, [zoomedPoint]);

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
      <AnimatePresence>
        {!zoomedPoint && (
          <motion.div
            key="instructions"
            className="pointer-events-auto rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-center backdrop-blur-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <h1 className="text-3xl font-light tracking-wide text-white">
              Spiral Journey
            </h1>
            <p className="mt-2 text-sm font-medium text-purple-200">
              Scroll with trackpad to navigate • Click markers to explore
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {zoomedPoint && (
          <motion.div
            key="zoomed"
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <div className="pointer-events-none absolute inset-0">
              {floatingParticles.map((particle) => (
                <motion.span
                  key={particle.id}
                  className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(167,139,250,0.9), rgba(236,72,153,0.9))',
                  }}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.6, 0],
                    scale: [0, 1, 1.5],
                    x: particle.x,
                    y: particle.y,
                  }}
                  transition={{
                    duration: 2,
                    ease: 'easeOut',
                    times: [0, 0.5, 1],
                    delay: particle.delay,
                  }}
                />
              ))}
            </div>

            <motion.button
              aria-label="Close artifact view"
              onClick={onClose}
              className="pointer-events-auto absolute right-8 top-8 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl font-bold text-white backdrop-blur-xl"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.3 }}
              whileHover={{ rotate: 90 }}
            >
              ×
            </motion.button>

            <motion.div
              className="pointer-events-auto absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
            >
              <div className="grid w-full max-w-6xl gap-6 px-6 md:grid-cols-3">
                <Card
                  icon="🎯"
                  title="Milestone Reached"
                  value={milestoneValue}
                  subtitle="Position in spiral"
                  delay={0.2}
                />
                <Card
                  icon="📊"
                  title="Depth Level"
                  value={`${journeyProgress}%`}
                  subtitle="Journey progress"
                  delay={0.4}
                />
                <Card
                  icon="⚡"
                  title="Energy"
                  value="High"
                  subtitle="Current resonance"
                  delay={0.6}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UIOverlay;
