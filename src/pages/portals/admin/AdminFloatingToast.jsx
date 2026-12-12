import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';

/**
 * Unified Admin Portal bottom-right frosted floating toast popup.
 */
export const AdminFloatingToast = ({ message, onDismiss }) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '22px',
            zIndex: 1100,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '9px 12px 9px 10px',
            borderRadius: '14px',
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            border: '1px solid #BBF7D0',
            boxShadow:
              '0 14px 34px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(22, 163, 74, 0.12)',
            maxWidth: 'min(420px, calc(100vw - 32px))',
          }}
        >
          <span
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={15} color="#16A34A" strokeWidth={2.3} />
          </span>
          <span
            style={{
              fontSize: '12.5px',
              fontWeight: '600',
              color: '#0F172A',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {message}
          </span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: '#F8FAFC',
              color: '#64748B',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={12.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
