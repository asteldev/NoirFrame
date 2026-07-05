import { ImageItem, DatabaseLog } from '../types';
import { DEFAULT_IMAGES } from '../data/defaultImages';

const STORAGE_KEY = 'flutter_gallery_images';
const LOG_KEY = 'flutter_gallery_db_logs';

export function getImagesFromDB(): ImageItem[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    // Initial seeding
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_IMAGES));
    addDBLog('SELECT', 'SELECT * FROM local_gallery ORDER BY order_index ASC;', DEFAULT_IMAGES.length);
    return DEFAULT_IMAGES;
  }
  const items = JSON.parse(stored) as ImageItem[];
  addDBLog('SELECT', 'SELECT * FROM local_gallery ORDER BY order_index ASC;', items.length);
  return items.sort((a, b) => a.orderIndex - b.orderIndex);
}

export function saveImagesToDB(images: ImageItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
}

export function updateImageOrderInDB(images: ImageItem[]): void {
  // Map and update order indexes
  const updated = images.map((img, index) => ({
    ...img,
    orderIndex: index
  }));
  saveImagesToDB(updated);

  // Generate a multi-row update log for realism
  const sql = `BEGIN TRANSACTION;\n` + 
    updated.map(img => `UPDATE local_gallery SET order_index = ${img.orderIndex} WHERE id = '${img.id}';`).join('\n') +
    `\nCOMMIT;`;
  addDBLog('UPDATE', sql, updated.length);
}

export function addImageToDB(name: string, url: string): ImageItem {
  const current = getImagesFromDB();
  const id = `img_${Date.now()}`;
  const simulatedPath = `/data/user/0/com.gallery/app_flutter/local_images/${name}`;
  const newItem: ImageItem = {
    id,
    name,
    simulatedPath,
    url,
    orderIndex: current.length,
    dateAdded: new Date().toISOString().replace('T', ' ').substring(0, 19)
  };
  
  const updated = [...current, newItem];
  saveImagesToDB(updated);

  const sql = `INSERT INTO local_gallery (id, name, path, order_index, date_added) \nVALUES ('${id}', '${name}', '${simulatedPath}', ${newItem.orderIndex}, '${newItem.dateAdded}');`;
  addDBLog('INSERT', sql, 1);
  
  return newItem;
}

export function deleteImageFromDB(id: string): void {
  const current = getImagesFromDB();
  const filtered = current.filter(img => img.id !== id);
  // Re-index remaining images
  const updated = filtered.map((img, index) => ({
    ...img,
    orderIndex: index
  }));
  saveImagesToDB(updated);

  const sql = `DELETE FROM local_gallery WHERE id = '${id}';\n-- Re-indexing remaining ${updated.length} items...`;
  addDBLog('DELETE', sql, 1);
}

export function resetDatabase(): ImageItem[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_IMAGES));
  localStorage.removeItem(LOG_KEY);
  addDBLog('RESET', 'DROP TABLE IF EXISTS local_gallery;\nCREATE TABLE local_gallery (\n  id TEXT PRIMARY KEY,\n  name TEXT,\n  path TEXT,\n  order_index INTEGER,\n  date_added TEXT\n);\n-- Seeded 6 default records.', DEFAULT_IMAGES.length);
  return DEFAULT_IMAGES;
}

export function getDBLogs(): DatabaseLog[] {
  const logs = localStorage.getItem(LOG_KEY);
  return logs ? JSON.parse(logs) : [];
}

export function addDBLog(operation: string, sql: string, affectedRows: number): void {
  const logs = getDBLogs();
  const newLog: DatabaseLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toLocaleTimeString(),
    operation,
    sql,
    affectedRows
  };
  const updatedLogs = [newLog, ...logs].slice(0, 50); // Keep last 50 queries
  localStorage.setItem(LOG_KEY, JSON.stringify(updatedLogs));
  
  // Dispatch a custom event to notify listeners
  window.dispatchEvent(new Event('db_logs_updated'));
}

export function clearDBLogs(): void {
  localStorage.removeItem(LOG_KEY);
  window.dispatchEvent(new Event('db_logs_updated'));
}
