import React, { useState, useEffect, useRef } from 'react';
import { ImageItem, DatabaseLog } from './types';
import { getImagesFromDB, updateImageOrderInDB, addImageToDB, deleteImageFromDB, getDBLogs, resetDatabase, clearDBLogs } from './lib/db';
import ZoomLightbox from './components/ZoomLightbox';
import DatabaseVisualizer from './components/DatabaseVisualizer';
import CodeExporter from './components/CodeExporter';
import { 
  Sparkles, Plus, Image as ImageIcon, Trash2, ArrowLeftRight, Check, Database, 
  Code, RefreshCw, X, ChevronUp, Terminal, Sliders, Info, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedZoomImage, setSelectedZoomImage] = useState<ImageItem | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dbLogs, setDbLogs] = useState<DatabaseLog[]>([]);
  const [showConsole, setShowConsole] = useState<boolean>(false);
  const [showSdk, setShowSdk] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  
  // For file uploading
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from Simulated DB
  useEffect(() => {
    setImages(getImagesFromDB());
    setDbLogs(getDBLogs());

    const handleLogsUpdate = () => {
      setDbLogs(getDBLogs());
    };
    window.addEventListener('db_logs_updated', handleLogsUpdate);
    return () => window.removeEventListener('db_logs_updated', handleLogsUpdate);
  }, []);

  // Reordering handler
  const handleReorder = (newImages: ImageItem[]) => {
    updateImageOrderInDB(newImages);
    setImages(getImagesFromDB());
  };

  // Add custom photo to DB
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          addImageToDB(file.name, reader.result);
          setImages(getImagesFromDB());
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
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
    
    handleReorder(reordered);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Delete handler
  const handleDelete = (id: string) => {
    deleteImageFromDB(id);
    setImages(getImagesFromDB());
  };

  // Factory Reset Database
  const handleReset = () => {
    const fresh = resetDatabase();
    setImages(fresh);
  };

  // Adjacent navigators in zoom view
  const handlePrevImage = () => {
    if (!selectedZoomImage) return;
    const idx = images.findIndex(img => img.id === selectedZoomImage.id);
    if (idx > 0) setSelectedZoomImage(images[idx - 1]);
  };

  const handleNextImage = () => {
    if (!selectedZoomImage) return;
    const idx = images.findIndex(img => img.id === selectedZoomImage.id);
    if (idx < images.length - 1) setSelectedZoomImage(images[idx + 1]);
  };

  // Filtered lists
  const filteredImages = images;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-white/20 selection:text-white overflow-x-hidden" id="museum-workbench">
      
      {/* Editorial Minimalism Header */}
      <header className="max-w-7xl mx-auto w-full px-6 pt-12 pb-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        >
          <h1 className="text-5xl sm:text-7xl font-normal text-white/95 font-script tracking-wide" style={{ fontFamily: '"Pinyon Script", cursive' }}>
            NoirFrame
          </h1>
        </motion.div>
      </header>

      {/* Main Grid Canvas - NO complex multi-menus, sidebars or layout noise */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-28">
        
        {/* Gallery Grid - Pinterest Columns */}
        {filteredImages.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-neutral-500 border border-dashed border-neutral-900 rounded-2xl"
          >
            <ImageIcon size={32} className="opacity-30 mb-3" />
            <span className="text-xs font-mono tracking-widest uppercase">No Archive Files Found</span>
            <span className="text-[10px] text-neutral-600 mt-1 uppercase font-mono">Import a new file to start the gallery</span>
          </motion.div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 w-full [column-fill:_balance]" id="gallery-picture-grid">
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img, idx) => {
                const originalIndex = images.findIndex(item => item.id === img.id);
                const isDragged = draggedIndex === originalIndex;
                const isDragOver = dragOverIndex === originalIndex;

                // Alternate sizes in true Pinterest/masonry style
                const heightClass = idx % 3 === 0 ? 'aspect-[3/4]' : idx % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[3/2]';

                return (
                  <motion.div
                    key={img.id}
                    layoutId={img.id}
                    layout
                    draggable
                    onDragStart={(e) => handleDragStart(e, originalIndex)}
                    onDragOver={(e) => handleDragOver(e, originalIndex)}
                    onDrop={(e) => handleDrop(e, originalIndex)}
                    onDragEnd={handleDragEnd}
                    className={`break-inside-avoid mb-6 relative ${heightClass} rounded-2xl overflow-hidden cursor-pointer bg-neutral-900/20 border transition-all duration-300 group ${
                      isDragOver
                        ? 'border-white border-dashed scale-95 opacity-50'
                        : isDragged
                        ? 'opacity-20 scale-90 border-neutral-700'
                        : 'border-neutral-900/60 hover:border-neutral-700'
                    }`}
                    onClick={() => setSelectedZoomImage(img)}
                    whileHover={{ y: -4 }}
                    id={`gallery-item-${img.id}`}
                  >
                    {/* Native Image Component */}
                    <img
                      src={img.url}
                      alt={img.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
                      referrerPolicy="no-referrer"
                    />

                    {/* Elite Hover Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(img.id);
                      }}
                      className="absolute bottom-4 right-4 p-2 rounded-full bg-neutral-950/80 hover:bg-red-500/90 active:bg-red-600 border border-white/10 text-white opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer hover:scale-110 shadow-lg"
                      id={`btn-delete-${img.id}`}
                      title="Delete Image from DB"
                    >
                      <Trash2 size={11} />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Hidden File Import Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Brandish Floating Action Button Menu (Bottom Right Corner) */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3 select-none">
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.9 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex flex-col items-end gap-2"
            >
              {/* Import Photo */}
              <button
                onClick={() => {
                  triggerUpload();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-neutral-950 hover:bg-neutral-100 active:bg-neutral-200 font-mono text-[10px] tracking-wider uppercase font-bold shadow-xl cursor-pointer transition-all border border-white/10"
                id="btn-floating-upload"
                title="Import photo to simulator"
              >
                <Plus size={12} className="stroke-[2.5px]" />
                <span>Import Photo</span>
              </button>

              {/* Database Toggle Console */}
              <button
                onClick={() => {
                  setShowConsole(!showConsole);
                  setShowSdk(false);
                  setIsMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono text-[10px] tracking-wider uppercase transition-all shadow-xl cursor-pointer border ${
                  showConsole 
                    ? 'bg-sky-500 text-white border-sky-600 font-medium' 
                    : 'bg-neutral-900/95 text-neutral-200 border border-neutral-800 hover:bg-neutral-800 hover:text-white'
                }`}
                id="btn-floating-db"
                title="Inspect simulated SQLite transactions"
              >
                <Database size={12} />
                <span>Database Console</span>
              </button>

              {/* SDK Export Drawer Toggle */}
              <button
                onClick={() => {
                  setShowSdk(!showSdk);
                  setShowConsole(false);
                  setIsMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono text-[10px] tracking-wider uppercase transition-all shadow-xl cursor-pointer border ${
                  showSdk 
                    ? 'bg-amber-500 text-neutral-950 border-amber-600 font-semibold' 
                    : 'bg-neutral-900/95 text-neutral-200 border border-neutral-800 hover:bg-neutral-800 hover:text-white'
                }`}
                id="btn-floating-sdk"
                title="Export Cross-Platform Dart Implementation Code"
              >
                <Code size={12} />
                <span>Dart SDK</span>
              </button>

              {/* Reset Database Seed */}
              <button
                onClick={() => {
                  handleReset();
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/95 text-red-400 border border-neutral-800 hover:bg-red-950/20 hover:text-red-300 transition-all font-mono text-[10px] tracking-wider uppercase shadow-xl cursor-pointer"
                title="Reset Database to Defaults"
                id="btn-floating-reset"
              >
                <RefreshCw size={12} />
                <span>Reset DB</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Trigger button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer border ${
            isMenuOpen 
              ? 'bg-neutral-900 border-neutral-800 text-white hover:bg-neutral-800' 
              : 'bg-white text-neutral-950 border-white hover:bg-neutral-100 hover:scale-105 active:scale-95'
          }`}
          id="btn-main-floating-trigger"
          title="Toggle actions menu"
        >
          <motion.div
            animate={{ rotate: isMenuOpen ? 135 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <Plus size={22} className={isMenuOpen ? '' : 'stroke-[2.5px]'} />
          </motion.div>
        </button>
      </div>

      {/* Simulated SQLite Log Console overlay */}
      <AnimatePresence>
        {showConsole && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-x-0 bottom-24 max-w-3xl mx-auto z-30 px-4"
          >
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden">
              <DatabaseVisualizer
                images={images}
                onDBReset={handleReset}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flutter SDK Exporter overlay */}
      <AnimatePresence>
        {showSdk && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-x-0 bottom-24 max-w-4xl mx-auto z-30 px-4"
          >
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden relative">
              <button 
                onClick={() => setShowSdk(false)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 cursor-pointer z-10"
              >
                <X size={12} />
              </button>
              <CodeExporter />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Immersive Fullscreen Zoom Lightbox with dramatic backdrop blur */}
      <AnimatePresence>
        {selectedZoomImage && (
          <ZoomLightbox
            image={selectedZoomImage}
            onClose={() => setSelectedZoomImage(null)}
            onPrev={images.findIndex(img => img.id === selectedZoomImage.id) > 0 ? handlePrevImage : undefined}
            onNext={images.findIndex(img => img.id === selectedZoomImage.id) < images.length - 1 ? handleNextImage : undefined}
            isDarkMode={true}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
