import React, { useState, useRef } from 'react';
import { ImageItem, DeviceType } from '../types';
import { 
  Plus, Search, GripVertical, Trash2, ArrowLeftRight, Check, Image as ImageIcon, Sparkles, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InteractiveGalleryProps {
  images: ImageItem[];
  onReorder: (newImages: ImageItem[]) => void;
  onSelectImage: (img: ImageItem) => void;
  onAddImage: (name: string, url: string) => void;
  onDeleteImage: (id: string) => void;
  deviceType: DeviceType;
  isDarkMode: boolean;
}

export default function InteractiveGallery({
  images,
  onReorder,
  onSelectImage,
  onAddImage,
  onDeleteImage,
  deviceType,
  isDarkMode,
}: InteractiveGalleryProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [reorderMode, setReorderMode] = useState<boolean>(false);
  const [selectedSwapIndex, setSelectedSwapIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtered images based on search
  const filteredImages = images.filter(img => 
    img.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    img.simulatedPath.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // File Upload Handlers (local base64 simulation)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onAddImage(file.name, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelection = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Drag and drop handlers (mouse interaction)
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    // set small ghost image or data
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;
    
    const reordered = [...images];
    const [draggedItem] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, draggedItem);
    
    onReorder(reordered);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Tap-to-Swap Handlers (for seamless touch support)
  const handleItemClick = (img: ImageItem, index: number) => {
    if (reorderMode) {
      if (selectedSwapIndex === null) {
        setSelectedSwapIndex(index);
      } else {
        if (selectedSwapIndex !== index) {
          // Swap positions
          const swapped = [...images];
          const temp = swapped[selectedSwapIndex];
          swapped[selectedSwapIndex] = swapped[index];
          swapped[index] = temp;
          onReorder(swapped);
        }
        setSelectedSwapIndex(null);
      }
    } else {
      onSelectImage(img);
    }
  };

  return (
    <div className={`flex flex-col h-full ${isDarkMode ? 'bg-neutral-900 text-neutral-100' : 'bg-white text-neutral-800'}`}>
      
      {/* Search & Tool Action Bar */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex flex-col gap-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder={deviceType === 'ios' ? 'Search local photos...' : 'Search media...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs pl-8 pr-3 py-1.5 focus:outline-none transition-all ${
              deviceType === 'ios'
                ? 'rounded-full bg-neutral-100 dark:bg-neutral-800 focus:bg-neutral-200/50'
                : 'rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 focus:border-sky-500'
            }`}
          />
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex gap-1.5">
            <button
              onClick={() => {
                setReorderMode(!reorderMode);
                setSelectedSwapIndex(null);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer transition-all ${
                reorderMode
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30 font-semibold'
                  : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
              }`}
              title="Toggle Tap-to-Swap / Drag Reordering Mode"
              id="btn-toggle-reorder"
            >
              <ArrowLeftRight size={12} />
              <span>{reorderMode ? 'Exit Swap' : 'Swap Mode'}</span>
            </button>
          </div>

          {/* Hidden native input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          <button
            onClick={triggerFileSelection}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white cursor-pointer shadow-sm transition-all ${
              deviceType === 'ios'
                ? 'bg-sky-500 hover:bg-sky-600 active:bg-sky-700'
                : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
            }`}
            id="btn-upload-photo"
          >
            <Plus size={12} />
            <span>Import Photo</span>
          </button>
        </div>
      </div>

      {/* Helper Notification Banner */}
      {reorderMode && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-3 py-1.5 text-[10px] text-amber-500 dark:text-amber-400 flex items-center gap-1.5 font-medium">
          <AlertCircle size={12} className="shrink-0" />
          <span>
            {selectedSwapIndex === null
              ? 'Tap any image, then tap another to swap'
              : 'Tap second image to complete the position swap'}
          </span>
        </div>
      )}

      {/* Image Gallery Grid */}
      <div className="flex-1 overflow-y-auto p-3" id="gallery-grid-container">
        {filteredImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-neutral-400 dark:text-neutral-500 font-sans text-xs">
            <ImageIcon size={36} className="opacity-35 mb-2" />
            <span>No images found</span>
            <span className="text-[10px] opacity-75 mt-0.5">Try searching another keyword or add a new photo!</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 xs:grid-cols-3 gap-2.5">
            <AnimatePresence initial={false}>
              {filteredImages.map((img, idx) => {
                const originalIndex = images.findIndex(item => item.id === img.id);
                const isSelectedForSwap = selectedSwapIndex === originalIndex;
                const isDragged = draggedIndex === originalIndex;
                const isDragOver = dragOverIndex === originalIndex;

                return (
                  <motion.div
                    key={img.id}
                    layoutId={img.id}
                    layout
                    draggable={!reorderMode}
                    onDragStart={(e) => handleDragStart(e, originalIndex)}
                    onDragOver={(e) => handleDragOver(e, originalIndex)}
                    onDrop={(e) => handleDrop(e, originalIndex)}
                    onDragEnd={handleDragEnd}
                    className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer shadow-sm border select-none transition-all ${
                      isSelectedForSwap
                        ? 'ring-4 ring-amber-500 scale-95 z-10 border-amber-500'
                        : isDragOver
                        ? 'border-sky-400 border-dashed border-2 opacity-50 scale-95'
                        : isDragged
                        ? 'opacity-30 border-neutral-400 scale-90'
                        : isDarkMode
                        ? 'border-neutral-800 hover:border-neutral-700 bg-neutral-950/40'
                        : 'border-neutral-150 hover:border-neutral-300 bg-neutral-50'
                    }`}
                    onClick={() => handleItemClick(img, originalIndex)}
                    whileHover={{ scale: reorderMode ? 0.98 : 1.02 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Render Image */}
                    <img
                      src={img.url}
                      alt={img.name}
                      className="w-full h-full object-cover pointer-events-none"
                      referrerPolicy="no-referrer"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                    {/* Top Actions: Drag indicator / Swap label */}
                    <div className="absolute top-1.5 left-1.5 right-1.5 flex justify-between items-center pointer-events-none">
                      {!reorderMode ? (
                        <div className="p-1 rounded-full bg-black/45 backdrop-blur-sm text-white/80">
                          <GripVertical size={10} />
                        </div>
                      ) : (
                        <div className={`text-[8px] font-bold px-1 rounded uppercase tracking-wider ${
                          isSelectedForSwap ? 'bg-amber-500 text-neutral-950' : 'bg-black/60 text-amber-400'
                        }`}>
                          {isSelectedForSwap ? 'Select target' : 'Swap target'}
                        </div>
                      )}

                      {/* DB Record Index Badge */}
                      <span className="text-[9px] font-mono font-bold text-white bg-black/45 px-1.5 py-0.5 rounded-full backdrop-blur-sm">
                        #{img.orderIndex}
                      </span>
                    </div>

                    {/* Bottom File Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-2 text-white pointer-events-none">
                      <p className="text-[10px] font-sans font-medium truncate mb-0.5 leading-tight">
                        {img.name}
                      </p>
                      <p className="text-[7px] font-mono text-neutral-300 truncate opacity-90 select-all">
                        {img.simulatedPath}
                      </p>
                    </div>

                    {/* Hover Delete Action (Active only when not reordering) */}
                    {!reorderMode && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteImage(img.id);
                        }}
                        className="absolute right-1.5 bottom-1.5 p-1.5 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white opacity-0 group-hover:opacity-100 hover:scale-110 transition-all shadow cursor-pointer"
                        id={`btn-delete-${img.id}`}
                        style={{
                          // For touchscreens where there is no hover, we reveal deletion via a long tap or when edit mode is toggled,
                          // but to keep it simple, we make it visible on hover and also easily accessible or always visible on touch screens.
                          opacity: 1, // Let's make it always visible so it works nicely on touch screens!
                        }}
                      >
                        <Trash2 size={10} />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Simulator Device Footer Info */}
      <div className={`px-4 py-2 text-[9px] text-center font-sans tracking-wide border-t flex justify-between items-center ${
        isDarkMode ? 'bg-neutral-950/80 border-neutral-800 text-neutral-400' : 'bg-neutral-50 border-neutral-150 text-neutral-500'
      }`}>
        <span className="flex items-center gap-1">
          <Sparkles size={10} className="text-amber-400 shrink-0" />
          <span>Grid updates trigger SQL statements automatically</span>
        </span>
        <span className="font-mono">v1.0.0</span>
      </div>
    </div>
  );
}
