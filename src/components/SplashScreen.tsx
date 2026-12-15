import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setVisible(false);
    }, 1150);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, 1550);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => {
            setVisible(false);
            setTimeout(onFinish, 250);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white cursor-pointer select-none"
          aria-label="LIKE Music Splash Screen"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <div className="w-28 h-28 rounded-[28px] overflow-hidden shadow-sm border border-black/5 bg-[#141414]">
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/image_f5db220a_8a5e5301.jpg`}
                alt="LIKE Music Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#141414]">
              LIKE Music
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
