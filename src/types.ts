export interface ImageItem {
  id: string;
  name: string;
  simulatedPath: string; // e.g. /data/user/0/com.example.gallery/app_flutter/local_images/photo_01.jpg
  url: string;           // Base64 or CDN URL
  orderIndex: number;
  dateAdded: string;
}

export type DeviceType = 'ios' | 'android';

export interface DatabaseLog {
  id: string;
  timestamp: string;
  operation: string; // e.g. 'INSERT', 'UPDATE', 'DELETE', 'QUERY'
  sql: string;       // Simulated SQL query executed
  affectedRows: number;
}
