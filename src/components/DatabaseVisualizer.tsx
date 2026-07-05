import React, { useState, useEffect } from 'react';
import { ImageItem, DatabaseLog } from '../types';
import { getImagesFromDB, getDBLogs, clearDBLogs, resetDatabase } from '../lib/db';
import { Database, Terminal, RefreshCw, Trash2, CheckCircle2, ChevronRight, Server } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DatabaseVisualizerProps {
  images: ImageItem[];
  onDBReset: () => void;
}

export default function DatabaseVisualizer({ images, onDBReset }: DatabaseVisualizerProps) {
  const [logs, setLogs] = useState<DatabaseLog[]>([]);
  const [activeTab, setActiveTab] = useState<'table' | 'logs'>('table');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  useEffect(() => {
    setLogs(getDBLogs());

    const handleLogUpdate = () => {
      setLogs(getDBLogs());
    };

    window.addEventListener('db_logs_updated', handleLogUpdate);
    return () => window.removeEventListener('db_logs_updated', handleLogUpdate);
  }, []);

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 3000);
  };

  const handleReset = () => {
    resetDatabase();
    onDBReset();
    triggerNotification('Database tables dropped and re-seeded!');
  };

  const handleClearLogs = () => {
    clearDBLogs();
    triggerNotification('Simulated query history logs cleared.');
  };

  return (
    <div className="flex flex-col h-full bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl" id="database-visualizer">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-950 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-500/10 text-sky-400 rounded-lg">
            <Database size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-neutral-100 uppercase tracking-wider font-sans">
              Local DB Engine
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">
              sqflite_helper.dart (SQLite)
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-mono text-neutral-300 border border-neutral-700 hover:text-white transition-colors cursor-pointer"
            title="Factory Reset Database"
            id="btn-db-reset"
          >
            <RefreshCw size={10} />
            <span>Reset DB</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-800 bg-neutral-950/50 text-xs">
        <button
          onClick={() => setActiveTab('table')}
          className={`flex-1 py-2 text-center font-mono transition-colors border-b-2 cursor-pointer ${
            activeTab === 'table'
              ? 'border-sky-500 text-sky-400 font-bold bg-neutral-900/30'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
          id="tab-db-table"
        >
          SELECT * FROM local_gallery; ({images.length} rows)
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 py-2 text-center font-mono transition-colors border-b-2 cursor-pointer relative ${
            activeTab === 'logs'
              ? 'border-sky-500 text-sky-400 font-bold bg-neutral-900/30'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
          id="tab-db-logs"
        >
          SQL Console Logs ({logs.length})
          {logs.length > 0 && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping" />
          )}
        </button>
      </div>

      {/* Database Container */}
      <div className="flex-1 overflow-auto p-3 min-h-[220px]">
        <AnimatePresence mode="wait">
          {activeTab === 'table' ? (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-3 h-full"
            >
              {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-neutral-500 font-sans text-xs text-center">
                  <Server size={32} className="opacity-30 mb-2" />
                  <span>Table 'local_gallery' is empty.</span>
                  <span className="text-[10px] text-neutral-600 mt-1">Import some images to insert rows!</span>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950/80">
                  <table className="w-full text-[10px] font-mono text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-900 text-neutral-400 border-b border-neutral-800">
                        <th className="p-2 border-r border-neutral-800 font-bold">id (TEXT PK)</th>
                        <th className="p-2 border-r border-neutral-800 font-bold">name (TEXT)</th>
                        <th className="p-2 border-r border-neutral-800 font-bold">path (TEXT UNIQUE)</th>
                        <th className="p-2 border-r border-neutral-800 font-bold">order_idx (INT)</th>
                        <th className="p-2 font-bold">date_added (TEXT)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/50 text-neutral-300">
                      {images.map((img) => (
                        <tr key={img.id} className="hover:bg-neutral-900/40 transition-colors">
                          <td className="p-2 border-r border-neutral-800 text-sky-400 select-all font-semibold">{img.id}</td>
                          <td className="p-2 border-r border-neutral-800 font-medium max-w-[120px] truncate">{img.name}</td>
                          <td className="p-2 border-r border-neutral-800 select-all max-w-[200px] truncate text-neutral-400" title={img.simulatedPath}>
                            {img.simulatedPath}
                          </td>
                          <td className="p-2 border-r border-neutral-800 text-center font-bold text-amber-400">{img.orderIndex}</td>
                          <td className="p-2 text-neutral-500">{img.dateAdded}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-2 h-full flex flex-col justify-between"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                  <Terminal size={12} className="text-neutral-500" />
                  SQLite Query Execution Trace:
                </span>
                {logs.length > 0 && (
                  <button
                    onClick={handleClearLogs}
                    className="text-[10px] text-red-400 hover:text-red-300 font-mono flex items-center gap-1 cursor-pointer"
                    id="btn-clear-db-logs"
                  >
                    <Trash2 size={10} />
                    <span>Clear logs</span>
                  </button>
                )}
              </div>

              {logs.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-8 text-neutral-500 font-mono text-[10px] text-center">
                  <span>No SQL events recorded.</span>
                  <span className="text-neutral-600 mt-1">Actions in the gallery will append SQL logs here!</span>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto space-y-2 max-h-[220px] pr-1 font-mono">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2 bg-neutral-950 rounded border border-neutral-800/80 hover:border-neutral-700/80 text-[10px]"
                    >
                      <div className="flex items-center justify-between text-[9px] text-neutral-500 mb-1 pb-1 border-b border-neutral-800/50">
                        <span className="flex items-center gap-1 font-semibold">
                          <ChevronRight size={10} className="text-sky-500" />
                          <span className={`px-1 rounded text-[8px] uppercase ${
                            log.operation === 'SELECT' ? 'bg-sky-500/10 text-sky-400' :
                            log.operation === 'INSERT' ? 'bg-emerald-500/10 text-emerald-400' :
                            log.operation === 'UPDATE' ? 'bg-amber-500/10 text-amber-400' :
                            log.operation === 'DELETE' ? 'bg-red-500/10 text-red-400' : 'bg-neutral-700 text-white'
                          }`}>
                            {log.operation}
                          </span>
                        </span>
                        <span>{log.timestamp}</span>
                      </div>
                      <pre className="text-neutral-300 font-mono overflow-x-auto whitespace-pre-wrap select-all leading-relaxed py-1">
                        {log.sql}
                      </pre>
                      <div className="text-[9px] text-neutral-500 mt-1 text-right italic font-sans">
                        Rows affected: {log.affectedRows}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Status Notification */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 right-4 bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1.5 z-20 font-sans font-medium"
          >
            <CheckCircle2 size={14} />
            <span>{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
