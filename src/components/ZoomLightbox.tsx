import React, { useState, useRef, useEffect } from 'react';
import { ImageItem } from '../types';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ZoomLightboxProps {
  image: ImageItem;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  isDarkMode: boolean;
}

export default function ZoomLightbox({ image, onClose, onPrev, onNext, isDarkMode }: ZoomLightboxProps) {
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [panMode, setPanMode] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pinchStartDistRef = useRef<number>(0);
  const pinchStartScaleRef = useRef<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset zoom on image change
  useEffect(() => {
    resetZoom();
  }, [image.id]);

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.5, 4));
    if (scale === 1) setPanMode(true);
  };

  const handleZoomOut = () => {
    setScale(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) {
        setPosition({ x: 0, y: 0 });
        setPanMode(false);
      }
      return next;
    });
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setPanMode(false);
  };

  const toggleDoubleTapZoom = () => {
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2.5);
      setPanMode(true);
    }
  };

  // Mouse Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 0.1;
    const delta = -e.deltaY;
    
    setScale(prev => {
      const newScale = prev + (delta > 0 ? zoomFactor : -zoomFactor);
      const clamped = Math.max(1, Math.min(newScale, 4));
      if (clamped === 1) {
        setPosition({ x: 0, y: 0 });
        setPanMode(false);
      } else {
        setPanMode(true);
      }
      return clamped;
    });
  };

  // Mouse/Touch Dragging for Pan
  const handleDragStart = (clientX: number, clientY: number) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: clientX - position.x, y: clientY - position.y };
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!isDragging || scale <= 1) return;
    const nextX = clientX - dragStartRef.current.x;
    const nextY = clientY - dragStartRef.current.y;
    
    // Calculate boundaries (optional, let user pan freely but with soft limits)
    const bound = (scale - 1) * 200;
    const clampedX = Math.max(-bound - 300, Math.min(bound + 300, nextX));
    const clampedY = Math.max(-bound - 300, Math.min(bound + 300, nextY));

    setPosition({ x: clampedX, y: clampedY });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  // Touch Interactions (Pinch and single-finger pan)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartDistRef.current = dist;
      pinchStartScaleRef.current = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
    } else if (e.touches.length === 2 && pinchStartDistRef.current > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = dist / pinchStartDistRef.current;
      setScale(Math.max(1, Math.min(pinchStartScaleRef.current * factor, 4)));
      if (scale > 1) setPanMode(true);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      handleDragEnd();
      pinchStartDistRef.current = 0;
    }
  };

  // Listen to escape key for closing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-neutral-950/90 text-white backdrop-blur-2xl`}
      id="zoom-lightbox"
    >
      {/* Lightbox Header */}
      <div className="flex items-center justify-end px-6 py-5 bg-gradient-to-b from-neutral-950/80 to-transparent z-10">
        <button
          onClick={onClose}
          className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 active:bg-white/20 border border-white/10 transition-all cursor-pointer"
          id="btn-close-lightbox"
        >
          <X size={16} />
        </button>
      </div>

      {/* Main Interactive Stage */}
      <div 
        ref={containerRef}
        className="relative flex-1 flex items-center justify-center w-full h-full select-none touch-none overflow-hidden"
        onWheel={handleWheel}
        onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Zoomed Image Container */}
        <div
          className="relative flex items-center justify-center w-full h-full p-4 animate-fade-in"
          onDoubleClick={toggleDoubleTapZoom}
        >
          <motion.div
            drag={scale === 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(event, info) => {
              if (scale === 1) {
                const swipeThreshold = 60;
                if (info.offset.x > swipeThreshold) {
                  if (onPrev) onPrev();
                } else if (info.offset.x < -swipeThreshold) {
                  if (onNext) onNext();
                }
              }
            }}
            style={{
              x: position.x,
              y: position.y,
              scale: scale,
              cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'pointer',
            }}
            transition={isDragging ? { type: 'tween', duration: 0 } : { type: 'spring', stiffness: 220, damping: 26 }}
            className="max-w-full max-h-full flex items-center justify-center relative shadow-2xl"
          >
            <img
              src={image.url}
              alt={image.name}
              className="max-w-full max-h-[70vh] md:max-h-[80vh] object-contain rounded-lg pointer-events-none select-none border border-neutral-800"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
