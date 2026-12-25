import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * MorphModal - Apple iOS-style fluid expanding/contracting modal.
 * Uses the Web Animations API for 100% hardware-accelerated, glitch-free
 * FLIP morphing between the trigger button coordinates and modal dialog.
 */
export default function MorphModal({
  isOpen,
  onClose,
  triggerRect,
  children,
  className = '',
  backdropClassName = 'bg-black/60 backdrop-blur-md',
  maxWidth = 'max-w-lg',
  borderRadius = '28px'
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);

  const cardRef = useRef(null);
  const backdropRef = useRef(null);
  const animationRef = useRef(null);
  const backdropAnimRef = useRef(null);
  const deltaRef = useRef(null);

  // Synchronize open / close lifecycle and lock background scroll
  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      setIsClosing(false);
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      return () => {
        document.body.style.overflow = prevBodyOverflow || '';
        document.documentElement.style.overflow = prevHtmlOverflow || '';
      };
    } else if (isMounted && !isClosing) {
      setIsClosing(true);
      setContentVisible(false);
    }
  }, [isOpen]);

  // Clean up scroll lock on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, []);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isClosing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isClosing, onClose]);

  // Handle Opening Animation
  useLayoutEffect(() => {
    if (!isMounted || isClosing || !cardRef.current) return;

    const el = cardRef.current;

    // Reset styles so getBoundingClientRect() measures TRUE untransformed geometry
    el.style.transform = 'none';
    el.style.transition = 'none';
    el.style.opacity = '1';

    const targetRect = el.getBoundingClientRect();

    let deltaX = 0;
    let deltaY = 30;
    let scaleX = 0.85;
    let scaleY = 0.85;
    let initialRadius = borderRadius;

    if (triggerRect && triggerRect.width > 0 && triggerRect.height > 0) {
      const sourceCenterX = triggerRect.left + triggerRect.width / 2;
      const sourceCenterY = triggerRect.top + triggerRect.height / 2;
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;

      deltaX = sourceCenterX - targetCenterX;
      deltaY = sourceCenterY - targetCenterY;
      scaleX = Math.max(triggerRect.width / targetRect.width, 0.04);
      scaleY = Math.max(triggerRect.height / targetRect.height, 0.04);
      initialRadius = triggerRect.borderRadius || '9999px';
    }

    // Store accurate delta for closing animation
    deltaRef.current = { deltaX, deltaY, scaleX, scaleY, initialRadius };

    // Animate Card with Apple Spring physics curve
    if (animationRef.current) {
      animationRef.current.cancel();
    }

    animationRef.current = el.animate(
      [
        {
          transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
          borderRadius: initialRadius,
          opacity: 0.85
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          borderRadius: borderRadius,
          opacity: 1
        }
      ],
      {
        duration: 420,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards'
      }
    );

    // Fade in inner content smoothly after card expands
    const contentTimer = setTimeout(() => setContentVisible(true), 70);

    // Animate Backdrop fade-in
    if (backdropRef.current) {
      if (backdropAnimRef.current) backdropAnimRef.current.cancel();
      backdropAnimRef.current = backdropRef.current.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        {
          duration: 350,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards'
        }
      );
    }

    return () => clearTimeout(contentTimer);
  }, [isMounted, isClosing]);

  // Handle Closing Animation
  useLayoutEffect(() => {
    if (!isClosing || !cardRef.current) return;

    const el = cardRef.current;
    const { deltaX = 0, deltaY = 30, scaleX = 0.85, scaleY = 0.85, initialRadius = borderRadius } =
      deltaRef.current || {};

    if (animationRef.current) {
      animationRef.current.cancel();
    }

    const closeAnim = el.animate(
      [
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          borderRadius: borderRadius,
          opacity: 1
        },
        {
          transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`,
          borderRadius: initialRadius,
          opacity: 0
        }
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
        fill: 'forwards'
      }
    );

    if (backdropRef.current) {
      if (backdropAnimRef.current) backdropAnimRef.current.cancel();
      backdropAnimRef.current = backdropRef.current.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        {
          duration: 300,
          easing: 'ease-out',
          fill: 'forwards'
        }
      );
    }

    closeAnim.onfinish = () => {
      setIsMounted(false);
      setIsClosing(false);
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isClosing]);

  if (!isMounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 pointer-events-auto overscroll-contain"
      onWheel={(e) => {
        if (!e.target.closest('.overflow-y-auto, .overflow-auto')) {
          e.preventDefault();
        }
      }}
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={() => {
          if (!isClosing) onClose();
        }}
        onWheel={(e) => {
          e.preventDefault();
        }}
        onTouchMove={(e) => {
          e.preventDefault();
        }}
        className={`fixed inset-0 ${backdropClassName} cursor-pointer touch-none`}
      />

      {/* Morphing Modal Card */}
      <div
        ref={cardRef}
        style={{
          transformOrigin: 'center center',
          willChange: 'transform, border-radius, opacity'
        }}
        className={`relative z-10 w-full ${maxWidth} shadow-2xl overscroll-contain flex flex-col ${className}`}
      >
        <div
          className="w-full h-full flex flex-col flex-1 min-h-0 transition-opacity duration-200 ease-out"
          style={{
            opacity: contentVisible && !isClosing ? 1 : 0
          }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

