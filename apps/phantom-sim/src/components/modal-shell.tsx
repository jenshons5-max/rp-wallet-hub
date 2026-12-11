import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconClose } from './ui/icons';

interface ModalShellProps {
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
  fullHeight?: boolean;
}

export default function ModalShell({ title, onClose, children, fullHeight = false }: ModalShellProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[900] flex items-end justify-center sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.section
        className={`relative z-10 flex w-full max-w-[430px] flex-col overflow-hidden rounded-t-[24px] bg-[#161616] sm:rounded-[24px] ${fullHeight ? 'h-[92dvh]' : 'max-h-[92dvh]'}`}
        initial={{ y: 60, opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      >
        <header className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <h2 className="text-[17px] font-bold text-white">{title}</h2>
          {onClose && (
            <button onClick={onClose} aria-label="Schliessen" className="flex size-8 items-center justify-center rounded-full bg-white/[0.06] text-white/60 active:bg-white/10">
              <IconClose size={17} />
            </button>
          )}
        </header>
        <div className="flex-1 overflow-y-auto no-scrollbar">{children}</div>
      </motion.section>
    </motion.div>
  );
}

export function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[950]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.aside
            className="absolute right-0 top-0 h-full w-[82%] max-w-[330px] bg-[#161616] p-5"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
          >
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
