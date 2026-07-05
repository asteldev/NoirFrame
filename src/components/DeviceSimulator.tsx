import React from 'react';
import { DeviceType, ImageItem } from '../types';
import InteractiveGallery from './InteractiveGallery';
import { Smartphone, MonitorCheck, Sun, Moon, Battery, Wifi, Signal, MoreVertical, Menu } from 'lucide-react';
import { motion } from 'motion/react';

interface DeviceSimulatorProps {
  deviceType: DeviceType;
  setDeviceType: (t: DeviceType) => void;
  isDarkMode: boolean;
  setIsDarkMode: (d: boolean) => void;
  images: ImageItem[];
  onReorder: (newImages: ImageItem[]) => void;
  onSelectImage: (img: ImageItem) => void;
  onAddImage: (name: string, url: string) => void;
  onDeleteImage: (id: string) => void;
}

export default function DeviceSimulator({
  deviceType,
  setDeviceType,
  isDarkMode,
  setIsDarkMode,
  images,
  onReorder,
  onSelectImage,
  onAddImage,
  onDeleteImage,
}: DeviceSimulatorProps) {
  
  // Real local time formatted nicely for status bars
  const [timeStr, setTimeStr] = React.useState('09:41');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      
      if (deviceType === 'ios') {
        const h = hours % 12 || 12;
        setTimeStr(`${h}:${mins}`);
      } else {
        const h = hours.toString().padStart(2, '0');
        setTimeStr(`${h}:${mins}`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, [deviceType]);

  return (
    <div className="flex flex-col items-center gap-6" id="device-simulator-container">
      {/* Device Type Toggle & Dark Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full max-w-[400px] px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDeviceType('ios')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              deviceType === 'ios'
                ? 'bg-sky-500 text-white shadow'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
            id="btn-toggle-ios"
          >
            <Smartphone size={14} />
            <span>Apple iOS</span>
          </button>
          
          <button
            onClick={() => setDeviceType('android')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              deviceType === 'android'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
            id="btn-toggle-android"
          >
            <Smartphone size={14} />
            <span>Android</span>
          </button>
        </div>

        {/* Device Theme Toggle (Applies to simulator local images view) */}
        <div className="flex items-center gap-2 border-l border-neutral-800 pl-3">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Toggle Device Dark Mode"
            id="btn-toggle-device-theme"
          >
            {isDarkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
          </button>
          <span className="text-[10px] font-mono text-neutral-400 hidden xs:inline uppercase">
            {isDarkMode ? 'Dark' : 'Light'}
          </span>
        </div>
      </div>

      {/* Visual Phone Frame Wrapper */}
      <div className="relative">
        
        {/* iOS Frame Shell styling */}
        {deviceType === 'ios' ? (
          <div className="relative w-[340px] h-[680px] bg-neutral-950 rounded-[48px] p-3.5 shadow-2xl border-4 border-neutral-800/80 ring-1 ring-white/10 select-none">
            {/* Dynamic Island Notch */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-full z-30 flex items-center justify-center border border-neutral-800/20">
              <div className="absolute right-4 w-2 h-2 bg-neutral-900 rounded-full" />
              <div className="absolute right-8 w-1.5 h-1.5 bg-neutral-950 rounded-full" />
            </div>

            {/* Side Buttons layout */}
            <div className="absolute top-28 -left-[6px] w-[2px] h-12 bg-neutral-700 rounded-r-sm" />
            <div className="absolute top-44 -left-[6px] w-[2px] h-12 bg-neutral-700 rounded-r-sm" />
            <div className="absolute top-36 -right-[6px] w-[2px] h-16 bg-neutral-700 rounded-l-sm" />

            {/* Interactive Screen viewport */}
            <div className="w-full h-full bg-white dark:bg-neutral-900 rounded-[34px] overflow-hidden flex flex-col relative border border-black/40 shadow-inner">
              
              {/* iOS Status Bar */}
              <div className={`h-11 px-6 flex items-end justify-between pb-1.5 text-xs font-semibold z-20 select-none ${
                isDarkMode ? 'bg-neutral-900 text-white' : 'bg-white text-black'
              }`}>
                <span className="text-[11px] font-sans tracking-wide">{timeStr}</span>
                <div className="flex items-center gap-1.5 pb-[2px]">
                  <Signal size={10} />
                  <Wifi size={10} />
                  <Battery size={11} className="rotate-0 shrink-0" />
                </div>
              </div>

              {/* iOS Cupertino Custom App Bar Header */}
              <div className={`px-4 py-2 flex items-center justify-between border-b ${
                isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-50 border-neutral-200'
              }`}>
                <span className={`text-base font-bold font-sans ${isDarkMode ? 'text-white' : 'text-neutral-900'}`}>
                  Cupertino Gallery
                </span>
                <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-500 tracking-wide">
                  iOS Style
                </span>
              </div>

              {/* Gallery Main Container Area */}
              <div className="flex-1 overflow-hidden">
                <InteractiveGallery
                  images={images}
                  onReorder={onReorder}
                  onSelectImage={onSelectImage}
                  onAddImage={onAddImage}
                  onDeleteImage={onDeleteImage}
                  deviceType="ios"
                  isDarkMode={isDarkMode}
                />
              </div>

              {/* iOS Bottom Navigation Pill Indicator */}
              <div className={`h-8 flex items-center justify-center pb-2 ${isDarkMode ? 'bg-neutral-950/40' : 'bg-neutral-100/40'}`}>
                <div className={`w-32 h-1 rounded-full ${isDarkMode ? 'bg-neutral-700' : 'bg-neutral-300'}`} />
              </div>

            </div>
          </div>
        ) : (
          /* Android Frame Shell styling */
          <div className="relative w-[340px] h-[680px] bg-neutral-950 rounded-[32px] p-3 shadow-2xl border-4 border-neutral-800/80 ring-1 ring-white/10 select-none">
            {/* Punch-hole camera lens */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-30 flex items-center justify-center border border-neutral-800/30">
              <div className="w-1.5 h-1.5 bg-neutral-900 rounded-full" />
            </div>

            {/* Power button style */}
            <div className="absolute top-36 -right-[5px] w-[1px] h-14 bg-neutral-700 rounded-l-sm" />

            {/* Interactive Screen viewport */}
            <div className="w-full h-full bg-white dark:bg-neutral-900 rounded-[22px] overflow-hidden flex flex-col relative border border-black/40 shadow-inner">
              
              {/* Android Status Bar */}
              <div className={`h-9 px-5 flex items-center justify-between text-[10px] font-sans z-20 select-none ${
                isDarkMode ? 'bg-neutral-900 text-neutral-300' : 'bg-neutral-50 text-neutral-700'
              }`}>
                <span>{timeStr}</span>
                <div className="flex items-center gap-1.5">
                  <Signal size={9} />
                  <Wifi size={9} />
                  <span className="font-semibold text-[8px] flex items-center gap-0.5">
                    88%
                    <Battery size={10} className="shrink-0" />
                  </span>
                </div>
              </div>

              {/* Android Material 3 Top Navigation Bar */}
              <div className={`px-4 py-3 flex items-center justify-between border-b ${
                isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-neutral-50 border-neutral-150'
              }`}>
                <div className="flex items-center gap-3">
                  <Menu size={16} className={isDarkMode ? 'text-neutral-400' : 'text-neutral-600'} />
                  <span className={`text-sm font-semibold font-sans tracking-wide ${isDarkMode ? 'text-neutral-100' : 'text-neutral-800'}`}>
                    Material Gallery
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MoreVertical size={16} className={isDarkMode ? 'text-neutral-400' : 'text-neutral-600'} />
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500">
                    M3 Style
                  </span>
                </div>
              </div>

              {/* Gallery Main Container Area */}
              <div className="flex-1 overflow-hidden">
                <InteractiveGallery
                  images={images}
                  onReorder={onReorder}
                  onSelectImage={onSelectImage}
                  onAddImage={onAddImage}
                  onDeleteImage={onDeleteImage}
                  deviceType="android"
                  isDarkMode={isDarkMode}
                />
              </div>

              {/* Android Classic Bottom Navigation Bar */}
              <div className={`h-11 flex items-center justify-around px-12 ${
                isDarkMode ? 'bg-neutral-950' : 'bg-neutral-50 border-t border-neutral-150'
              }`}>
                {/* Back triangle */}
                <div className="w-3.5 h-3.5 border-b-2 border-l-2 rotate-45 border-neutral-400 dark:border-neutral-600" />
                {/* Home circle */}
                <div className="w-3 h-3 rounded-full border-2 border-neutral-400 dark:border-neutral-600" />
                {/* Recents square */}
                <div className="w-3 h-3 rounded-xs border-2 border-neutral-400 dark:border-neutral-600" />
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Simulator Guidance Notes */}
      <div className="text-center text-[11px] text-neutral-400 font-sans tracking-wide max-w-[340px]">
        Double-click photos inside the phone screen to activate full-screen zoom, or drag/tap to arrange.
      </div>
    </div>
  );
}
