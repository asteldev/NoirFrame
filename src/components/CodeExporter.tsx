import React, { useState } from 'react';
import { Copy, Check, FileCode, Code, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const FLUTTER_FILES = [
  {
    name: 'pubspec.yaml',
    language: 'yaml',
    icon: '📦',
    description: 'Flutter project definition and package dependencies (sqflite, path_provider).',
    code: `name: flutter_gallery_app
description: A clean, modular interactive gallery app for iOS and Android.
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  cupertino_icons: ^1.0.5
  
  # Persistent Local Database Storage
  sqflite: ^2.3.0
  path: ^1.8.3
  path_provider: ^2.1.1
  
  # Drag & Drop grid layout (Highly compatible grid reordering package)
  reorderable_grid_view: ^2.1.2

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^2.0.1

flutter:
  uses-material-design: true
`
  },
  {
    name: 'database_helper.dart',
    language: 'dart',
    icon: '💾',
    description: 'SQLite database controller implementing path references persistence.',
    code: `import 'dart:async';
import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

class GalleryImage {
  final String id;
  final String name;
  final String simulatedPath;
  final String url;
  final int orderIndex;
  final String dateAdded;

  GalleryImage({
    required this.id,
    required this.name,
    required this.simulatedPath,
    required this.url,
    required this.orderIndex,
    required this.dateAdded,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'simulatedPath': simulatedPath,
      'url': url,
      'order_index': orderIndex,
      'date_added': dateAdded,
    };
  }

  factory GalleryImage.fromMap(Map<String, dynamic> map) {
    return GalleryImage(
      id: map['id'],
      name: map['name'],
      simulatedPath: map['simulatedPath'],
      url: map['url'],
      orderIndex: map['order_index'],
      dateAdded: map['date_added'],
    );
  }
}

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('local_gallery.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future _createDB(Database db, int version) async {
    await db.execute('''
      CREATE TABLE local_gallery (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        simulatedPath TEXT NOT NULL UNIQUE,
        url TEXT NOT NULL,
        order_index INTEGER NOT NULL,
        date_added TEXT NOT NULL
      )
    ''');
  }

  Future<List<GalleryImage>> fetchAllImages() async {
    final db = await instance.database;
    final result = await db.query('local_gallery', orderBy: 'order_index ASC');
    return result.map((json) => GalleryImage.fromMap(json)).toList();
  }

  Future<int> insertImage(GalleryImage image) async {
    final db = await instance.database;
    return await db.insert('local_gallery', image.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<int> deleteImage(String id) async {
    final db = await instance.database;
    return await db.delete('local_gallery', where: 'id = ?', whereArgs: [id]);
  }

  Future<void> updateOrderIndices(List<GalleryImage> images) async {
    final db = await instance.database;
    final batch = db.batch();
    for (int i = 0; i < images.length; i++) {
      batch.update(
        'local_gallery',
        {'order_index': i},
        where: 'id = ?',
        whereArgs: [images[i].id],
      );
    }
    await batch.commit(noResult: true);
  }
}
`
  },
  {
    name: 'gallery_screen.dart',
    language: 'dart',
    icon: '📱',
    description: 'Fully responsive Material & Cupertino adaptive gallery grid with Drag-and-Drop.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'dart:io';
import 'package:reorderable_grid_view/reorderable_grid_view.dart';
import 'database_helper.dart';
import 'zoom_viewer.dart';

class GalleryScreen extends StatefulWidget {
  const GalleryScreen({Key? key}) : super(key: key);

  @override
  State<GalleryScreen> createState() => _GalleryScreenState();
}

class _GalleryScreenState extends State<GalleryScreen> {
  List<GalleryImage> _images = [];
  bool _isLoading = true;
  bool _isDarkMode = false;

  @override
  void initState() {
    super.initState();
    _loadImages();
  }

  Future<void> _loadImages() async {
    setState(() => _isLoading = true);
    final data = await DatabaseHelper.instance.fetchAllImages();
    setState(() {
      _images = data;
      _isLoading = false;
    });
  }

  Future<void> _reorderImages(int oldIndex, int newIndex) async {
    if (oldIndex == newIndex) return;
    setState(() {
      final item = _images.removeAt(oldIndex);
      _images.insert(newIndex, item);
    });
    // Persist new indices to local SQLite DB
    await DatabaseHelper.instance.updateOrderIndices(_images);
  }

  void _navigateToZoom(GalleryImage image) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => ZoomViewer(
          image: image,
          onPrev: _images.indexOf(image) > 0 ? () => _navigateAdjacent(image, -1) : null,
          onNext: _images.indexOf(image) < _images.length - 1 ? () => _navigateAdjacent(image, 1) : null,
        ),
      ),
    );
  }

  void _navigateAdjacent(GalleryImage current, int offset) {
    final curIdx = _images.indexOf(current);
    final nextIdx = curIdx + offset;
    if (nextIdx >= 0 && nextIdx < _images.length) {
      Navigator.of(context).pushReplacement(
        PageRouteBuilder(
          pageBuilder: (_, __, ___) => ZoomViewer(
            image: _images[nextIdx],
            onPrev: nextIdx > 0 ? () => _navigateAdjacent(_images[nextIdx], -1) : null,
            onNext: nextIdx < _images.length - 1 ? () => _navigateAdjacent(_images[nextIdx], 1) : null,
          ),
          transitionsBuilder: (_, anim, __, child) => FadeTransition(opacity: anim, child: child),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    // Platform Adaptive Design (Cupertino for iOS, Material for Android)
    final isIOS = Theme.of(context).platform == TargetPlatform.iOS;
    
    final appTheme = _isDarkMode ? ThemeData.dark() : ThemeData.light();

    return Theme(
      data: appTheme,
      child: Scaffold(
        appBar: isIOS 
          ? CupertinoNavigationBar(
              middle: const Text('Flutter Gallery'),
              trailing: CupertinoButton(
                padding: EdgeInsets.zero,
                child: Icon(_isDarkMode ? CupertinoIcons.sun_max : CupertinoIcons.moon),
                onPressed: () => setState(() => _isDarkMode = !_isDarkMode),
              ),
            ) as PreferredSizeWidget
          : AppBar(
              title: const Text('Flutter Gallery'),
              actions: [
                IconButton(
                  icon: Icon(_isDarkMode ? Icons.light_mode : Icons.dark_mode),
                  onPressed: () => setState(() => _isDarkMode = !_isDarkMode),
                )
              ],
            ),
        body: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _images.isEmpty
                ? const Center(child: Text('No photos local to this device.'))
                : SafeArea(
                    child: Padding(
                      padding: const EdgeInsets.all(8.0),
                      child: LayoutBuilder(
                        builder: (context, constraints) {
                          // Make it fully responsive depending on screen width
                          int crossAxisCount = 2;
                          if (constraints.maxWidth > 900) {
                            crossAxisCount = 5;
                          } else if (constraints.maxWidth > 600) {
                            crossAxisCount = 3;
                          }

                          return ReorderableGridView.count(
                            crossAxisCount: crossAxisCount,
                            mainAxisSpacing: 8.0,
                            crossAxisSpacing: 8.0,
                            onReorder: _reorderImages,
                            children: _images.map((image) {
                              return GestureDetector(
                                key: ValueKey(image.id),
                                onTap: () => _navigateToZoom(image),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(12),
                                  child: Card(
                                    elevation: 2,
                                    margin: EdgeInsets.zero,
                                    child: Stack(
                                      fit: StackFit.expand,
                                      children: [
                                        Image.network(
                                          image.url,
                                          fit: BoxFit.cover,
                                          errorBuilder: (_, __, ___) => const Icon(Icons.broken_image),
                                        ),
                                        Positioned(
                                          bottom: 0,
                                          left: 0,
                                          right: 0,
                                          child: Container(
                                            decoration: const BoxDecoration(
                                              gradient: LinearGradient(
                                                colors: [Colors.black54, Colors.transparent],
                                                begin: Alignment.bottomCenter,
                                                end: Alignment.topCenter,
                                              ),
                                            ),
                                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                            child: Text(
                                              image.name,
                                              style: const TextStyle(color: Colors.white, fontSize: 10),
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                            ),
                                          ),
                                        ),
                                        // Drag Indicator Accent
                                        const Positioned(
                                          top: 6,
                                          right: 6,
                                          child: Icon(Icons.drag_indicator, color: Colors.white70, size: 18),
                                        )
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            }).toList(),
                          );
                        },
                      ),
                    ),
                  ),
      ),
    );
  }
}
`
  },
  {
    name: 'zoom_viewer.dart',
    language: 'dart',
    icon: '🔍',
    description: 'Implements fluid double-platform InteractiveViewer for zooming and dragging.',
    code: `import 'package:flutter/material.dart';
import 'database_helper.dart';

class ZoomViewer extends StatefulWidget {
  final GalleryImage image;
  final VoidCallback? onPrev;
  final VoidCallback? onNext;

  const ZoomViewer({
    Key? key,
    required this.image,
    this.onPrev,
    this.onNext,
  }) : super(key: key);

  @override
  State<ZoomViewer> createState() => _ZoomViewerState();
}

class _ZoomViewerState extends State<ZoomViewer> {
  final TransformationController _transformationController = TransformationController();
  TapDownDetails? _doubleTapDetails;

  @override
  void dispose() {
    _transformationController.dispose();
    super.dispose();
  }

  void _handleDoubleTap() {
    if (_transformationController.value != Matrix4.identity()) {
      _transformationController.value = Matrix4.identity();
    } else {
      final position = _doubleTapDetails!.localPosition;
      _transformationController.value = Matrix4.identity()
        ..translate(-position.dx * 1.5, -position.dy * 1.5)
        ..scale(2.5);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.image.name, style: const TextStyle(color: Colors.white, fontSize: 14)),
            Text(
              widget.image.simulatedPath,
              style: TextStyle(color: Colors.white54, fontSize: 10, fontFamily: 'monospace'),
            ),
          ],
        ),
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Flutter InteractiveViewer supports scroll wheel, pinch, and drag pan out of the box!
          Center(
            child: GestureDetector(
              onDoubleTapDown: (d) => _doubleTapDetails = d,
              onDoubleTap: _handleDoubleTap,
              child: InteractiveViewer(
                transformationController: _transformationController,
                minScale: 1.0,
                maxScale: 4.0,
                boundaryMargin: const EdgeInsets.all(20.0),
                child: Image.network(
                  widget.image.url,
                  fit: BoxFit.contain,
                ),
              ),
            ),
          ),
          
          // Prev Arrow
          if (widget.onPrev != null)
            Positioned(
              left: 12,
              top: 0,
              bottom: 0,
              child: Center(
                child: CircleAvatar(
                  backgroundColor: Colors.black54,
                  child: IconButton(
                    icon: const Icon(Icons.chevron_left, color: Colors.white),
                    onPressed: widget.onPrev,
                  ),
                ),
              ),
            ),

          // Next Arrow
          if (widget.onNext != null)
            Positioned(
              right: 12,
              top: 0,
              bottom: 0,
              child: Center(
                child: CircleAvatar(
                  backgroundColor: Colors.black54,
                  child: IconButton(
                    icon: const Icon(Icons.chevron_right, color: Colors.white),
                    onPressed: widget.onNext,
                  ),
                ),
              ),
            ),
            
          // Real-time Zoom feedback
          Positioned(
            bottom: 24,
            left: 0,
            right: 0,
            child: Center(
              child: Container(
                decoration: BoxDecoration(
                  color: Colors.black54,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.white12),
                ),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: const Text(
                  'Pinch / Scroll to zoom • Drag to pan',
                  style: TextStyle(color: Colors.white70, fontSize: 11),
                ),
              ),
            ),
          )
        ],
      ),
    );
  }
}
`
  }
];

export default function CodeExporter() {
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const file = FLUTTER_FILES[selectedFileIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(file.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl" id="code-exporter">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-950 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
            <Code size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-neutral-100 uppercase tracking-wider font-sans">
              Flutter Dart Code SDK
            </span>
            <span className="text-[10px] text-neutral-400 font-mono">
              Ready-to-use Cross-Platform Code
            </span>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-sans text-xs font-semibold cursor-pointer shadow-sm transition-colors"
          id="btn-copy-code"
        >
          {copied ? (
            <>
              <Check size={12} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* Selector Grid */}
      <div className="flex flex-wrap border-b border-neutral-800 bg-neutral-950/40 p-2 gap-1">
        {FLUTTER_FILES.map((f, idx) => (
          <button
            key={f.name}
            onClick={() => setSelectedFileIndex(idx)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
              selectedFileIndex === idx
                ? 'bg-neutral-800 text-amber-400 border border-neutral-700/50 font-bold'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40 border border-transparent'
            }`}
            id={`btn-code-tab-${idx}`}
          >
            <span>{f.icon}</span>
            <span>{f.name}</span>
          </button>
        ))}
      </div>

      {/* Description Info */}
      <div className="px-4 py-2 bg-neutral-950/20 text-xs text-neutral-400 flex items-start gap-2 border-b border-neutral-800/40 font-sans">
        <HelpCircle size={14} className="text-sky-500 mt-0.5 shrink-0" />
        <span>{file.description}</span>
      </div>

      {/* Code Area */}
      <div className="flex-1 overflow-auto p-4 bg-neutral-950/80 font-mono text-xs text-neutral-300 leading-relaxed max-h-[380px] min-h-[220px]">
        <pre className="select-all">
          <code>{file.code}</code>
        </pre>
      </div>
    </div>
  );
}
