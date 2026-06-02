import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import SnakeGame from "./SnakeGame";
import BounceGame from "./BounceGame";
import { 
  Waves, 
  Sparkles, 
  Trophy, 
  Coins, 
  Trash2, 
  Wrench, 
  Volume2, 
  VolumeX, 
  Zap, 
  ShoppingBag, 
  Compass, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight,
  Sparkle,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Award,
  Image as ImageIcon,
  Upload,
  Eye,
  EyeOff,
  Maximize2,
  ListOrdered,
  Hourglass,
  Grid,
  Gamepad2,
  Check
} from "lucide-react";

// Types for Jigsaw Puzzle
interface JigsawPiece {
  id: number;
  correctIndex: number;
  currentIndex: number;
  x: number; // grid column
  y: number; // grid row
}

const DEFAULT_IMAGES = [
  { id: "pantai1", name: "Pantai Tanjung Tinggi Belitung", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80" },
  { id: "pantai2", name: "Mercusuar Pulau Lengkuas", url: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80" },
  { id: "pantai3", name: "Batu Granit Garuda Belitung", url: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=800&q=80" }
];

export default function GameSection() {
  const [activeSubGame, setActiveSubGame] = useState<"jigsaw" | "snake" | "bounce" | null>(null);

  // Global Audio Synthesizer Toggle
  const [audioActive, setAudioActive] = useState<boolean>(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContextClass();
      } catch (err) {
        console.error("Audio API not supported", err);
      }
    }
  };

  const playSynthesizerNotes = (freqs: number[], type: OscillatorType = "sine", duration = 0.25, volume = 0.12) => {
    if (!audioActive) return;
    initAudio();
    const ctx = audioContextRef.current;
    if (!ctx || ctx.state === "suspended") return;
    try {
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume / freqs.length, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + duration + idx * 0.05);
      });
    } catch (e) {}
  };

  const toggleAudio = () => {
    setAudioActive(prev => {
      const next = !prev;
      if (next) {
        initAudio();
        if (audioContextRef.current && audioContextRef.current.state === "suspended") {
          audioContextRef.current.resume();
        }
      }
      return next;
    });
  };

  // ==========================================
  // JIGSAW PUZZLE STATE & ACTIONS
  // ==========================================
  const [puzzleImage, setPuzzleImage] = useState<string>(DEFAULT_IMAGES[0].url);
  const [difficulty, setDifficulty] = useState<number>(3); // 3x3 default, 5x5, 8x8, 10x10
  const [pieces, setPieces] = useState<JigsawPiece[]>([]);
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [puzzleMoves, setPuzzleMoves] = useState<number>(0);
  const [puzzleTime, setPuzzleTime] = useState<number>(0);
  const [isPuzzleRunning, setIsPuzzleRunning] = useState<boolean>(false);
  const [puzzleCompleted, setPuzzleCompleted] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  
  // High scores tracking
  const [bestScore, setBestScore] = useState<{ moves: number; time: number } | null>(null);

  // Initialize and load saved high scores / state
  useEffect(() => {
    const savedScores = localStorage.getItem(`jigsaw_score_${difficulty}`);
    if (savedScores) {
      try {
        setBestScore(JSON.parse(savedScores));
      } catch (e) {}
    }
  }, [difficulty]);

  // Handle puzzle timer logic
  useEffect(() => {
    let timerId: any = null;
    if (isPuzzleRunning && !puzzleCompleted) {
      timerId = setInterval(() => {
        setPuzzleTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isPuzzleRunning, puzzleCompleted]);

  // Generate / Initialize puzzle pieces
  const generatePuzzle = (gridSize: number) => {
    const totalPieces = gridSize * gridSize;
    const initialList: JigsawPiece[] = [];
    
    for (let i = 0; i < totalPieces; i++) {
      initialList.push({
        id: i,
        correctIndex: i,
        currentIndex: i,
        x: i % gridSize,
        y: Math.floor(i / gridSize)
      });
    }

    // Shuffle pieces randomly until they are not completely in correct spots
    let shuffledList = [...initialList];
    let isFullyUnsolved = false;
    
    while (!isFullyUnsolved) {
      shuffledList.sort(() => Math.random() - 0.5);
      // check to see at least 50% are shuffled out of place
      const matched = shuffledList.filter((p, index) => p.correctIndex === index).length;
      if (matched < totalPieces * 0.5 || totalPieces <= 4) {
        isFullyUnsolved = true;
      }
    }

    // Reattach corresponding modified indexes
    shuffledList = shuffledList.map((p, index) => ({
      ...p,
      currentIndex: index,
      x: index % gridSize,
      y: Math.floor(index / gridSize)
    }));

    setPieces(shuffledList);
    setSelectedPieceIndex(null);
    setPuzzleMoves(0);
    setPuzzleTime(0);
    setIsPuzzleRunning(true);
    setPuzzleCompleted(false);
    playSynthesizerNotes([330, 440, 554, 659], "sine", 0.4, 0.2);
  };

  useEffect(() => {
    generatePuzzle(difficulty);
  }, [puzzleImage, difficulty]);

  // Handle Image Upload Action
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPuzzleImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Swap Piece click handling (Ultra responsive for mobile / iframe browsers)
  const handlePieceClick = (index: number) => {
    if (puzzleCompleted || !isPuzzleRunning) return;

    if (selectedPieceIndex === null) {
      setSelectedPieceIndex(index);
      playSynthesizerNotes([440], "triangle", 0.1, 0.15);
    } else {
      if (selectedPieceIndex === index) {
        // Toggle off selection
        setSelectedPieceIndex(null);
        return;
      }

      // Perform Grid Piece Swap
      const sourceIdx = selectedPieceIndex;
      const targetIdx = index;

      const updatedPieces = [...pieces];
      const sourcePiece = { ...updatedPieces[sourceIdx] };
      const targetPiece = { ...updatedPieces[targetIdx] };

      // Swap positions indicators
      sourcePiece.currentIndex = targetIdx;
      sourcePiece.x = targetIdx % difficulty;
      sourcePiece.y = Math.floor(targetIdx / difficulty);

      targetPiece.currentIndex = sourceIdx;
      targetPiece.x = sourceIdx % difficulty;
      targetPiece.y = Math.floor(sourceIdx / difficulty);

      updatedPieces[sourceIdx] = targetPiece;
      updatedPieces[targetIdx] = sourcePiece;

      setPieces(updatedPieces);
      setPuzzleMoves(m => m + 1);
      setSelectedPieceIndex(null);

      // Play soft swap/denting sound
      playSynthesizerNotes([330, 523], "sine", 0.15, 0.2);

      // Evaluate Progress & Completeness
      const completedCount = updatedPieces.filter(p => p.correctIndex === p.currentIndex).length;
      if (completedCount === difficulty * difficulty) {
        // Winner declared!
        setPuzzleCompleted(true);
        setIsPuzzleRunning(false);
        playSynthesizerNotes([523, 659, 783, 1046], "sine", 1.0, 0.4);

        // Save High Scores
        const currentBest = bestScore;
        const reachedNewRecord = !currentBest || puzzleTime < currentBest.time || (puzzleTime === currentBest.time && puzzleMoves < currentBest.moves);
        
        if (reachedNewRecord) {
          const freshBest = { moves: puzzleMoves + 1, time: puzzleTime };
          localStorage.setItem(`jigsaw_score_${difficulty}`, JSON.stringify(freshBest));
          setBestScore(freshBest);
        }
      }
    }
  };

  // Drag and drop events support
  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (puzzleCompleted) return;
    e.dataTransfer.setData("text/plain", index.toString());
    setSelectedPieceIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndexStr = e.dataTransfer.getData("text/plain");
    const sourceIndex = parseInt(sourceIndexStr, 10);
    
    if (!isNaN(sourceIndex) && sourceIndex !== targetIndex) {
      handlePieceClick(sourceIndex);
      handlePieceClick(targetIndex);
    }
  };

  // Progress calculations
  const calculateProgress = () => {
    if (pieces.length === 0) return 0;
    const correctlyPlaced = pieces.filter(p => p.correctIndex === p.currentIndex).length;
    return Math.round((correctlyPlaced / pieces.length) * 100);
  };

  // Convert seconds to clean clock format mm:ss
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };


// Unused sandcastle states removed

  // Sandcastle helper methods removed


  return (
    <div className={`py-12 min-h-screen transition-colors ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-gray-800'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Game Hub Header Navigation tabs */}
        <div className="bg-white dark:bg-gray-800 p-3 rounded-2xl flex flex-wrap justify-between items-center border border-gray-150 dark:border-gray-700 shadow-md gap-4">
          
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-blue-105 text-blue-600 dark:bg-blue-950 dark:text-blue-400 rounded-xl">
              <Gamepad2 className="w-5 h-5 animate-spin-slow" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-gray-900 dark:text-white font-display leading-tight">Daftar Game</h2>
              <p className="text-[10px] text-gray-400">Pilih game seru yang ingin Anda mainkan langsung di browser!</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setActiveSubGame(null);
                playSynthesizerNotes([392, 523], "sine", 0.2, 0.15);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeSubGame === null
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-805 dark:text-gray-305"
              }`}
            >
              🎮 Menu Utama Game
            </button>
            <button
              onClick={() => {
                setActiveSubGame("jigsaw");
                playSynthesizerNotes([392, 523], "sine", 0.2, 0.15);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeSubGame === "jigsaw"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-805 dark:text-gray-305"
              }`}
            >
              🧩 Jigsaw Puzzle
            </button>
            <button
              onClick={() => {
                setActiveSubGame("snake");
                playSynthesizerNotes([392, 523], "sine", 0.2, 0.15);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeSubGame === "snake"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-805 dark:text-gray-305"
              }`}
            >
              🐍 Snake Nokia
            </button>
            <button
              onClick={() => {
                setActiveSubGame("bounce");
                playSynthesizerNotes([392, 523], "sine", 0.2, 0.15);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeSubGame === "bounce"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-804 dark:text-gray-305"
              }`}
            >
              🔴 Bounce Classic
            </button>
          </div>

          {/* Theme switcher / Volume controls */}
          <div className="flex items-center gap-1.5 border-l pl-3 border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-gray-905 dark:text-gray-305 text-gray-600 text-xs font-bold leading-none"
              title="Ganti Tema"
            >
              {isDarkMode ? "☀️ Terang" : "🌙 Gelap"}
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* GAME DASHBOARD / SELECTION SCREEN */}
        {/* ========================================================================= */}
        {activeSubGame === null && (
          <div className="space-y-6 animate-fadeIn pb-12">
            <div className="text-center py-6 max-w-2xl mx-auto space-y-2">
              <span className="text-4xl">🏝️🎮✨</span>
              <h1 className="text-2xl font-black font-display text-gray-900 dark:text-white">Daftar Game Arena Pantai</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Mainkan game interaktif seru bertema pantai tropis Belitung secara gratis langsung di browser Anda! Data progres dan skormu otomatis disimpan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              
              {/* Box 1: Jigsaw Puzzle */}
              <div 
                onClick={() => {
                  setActiveSubGame("jigsaw");
                  playSynthesizerNotes([523, 659, 783], "sine", 0.25, 0.2);
                }}
                className="group relative bg-white dark:bg-gray-800 rounded-3xl border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full"
              >
                {/* Visual Thumbnail */}
                <div className="h-48 relative overflow-hidden bg-sky-100">
                  <img 
                    referrerPolicy="no-referrer"
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80" 
                    alt="Jigsaw Puzzle" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <span className="absolute top-4 left-4 bg-blue-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow">
                    Game Santai
                  </span>
                  <div className="absolute bottom-4 left-4 text-white">
                    <span className="text-2xl font-display font-medium">🧩 Jigsaw Puzzle</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed">
                      Susun kepingan acak dari foto-foto indah terpopuler di Bangka Belitung, seperti Pantai Tanjung Tinggi atau Mercusuar Pulau Lengkuas. Anda bahkan bisa mengunggah foto Anda sendiri!
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-1 rounded-md">
                        Unggah Foto Kustom
                      </span>
                      <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-1 rounded-md">
                        Pilihan Kesulitan 3x3 - 10x10
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <span className="text-[11px] text-gray-400">Offline Auto-Save</span>
                    <span className="text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      Mulai Main <Play className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Box 2: Nokia Snake */}
              <div 
                onClick={() => {
                  setActiveSubGame("snake");
                  playSynthesizerNotes([523, 659, 783], "sine", 0.25, 0.2);
                }}
                className="group relative bg-white dark:bg-gray-800 rounded-3xl border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full"
              >
                {/* Visual Thumbnail */}
                <div className="h-48 relative overflow-hidden bg-emerald-950 flex items-center justify-center">
                  {/* Grid effect thumbnail pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
                  <span className="absolute top-4 left-4 bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow">
                    Game Nostalgia
                  </span>
                  <div className="text-center text-emerald-400 space-y-2 select-none z-10">
                    <span className="text-7xl block animate-pulse">🐍</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <span className="text-2xl font-display font-medium">🐍 Snake Nokia Retro</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed font-sans">
                      Mainkan game ular legendaris klasik bergaya handphone Nokia jadul 3310. Kendalikan ular menyusuri layar dan memakan buah kelapa segar untuk meraih rekor tertinggi Anda!
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 font-sans">
                      <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-1 rounded-md">
                        Nokia 3310 Style
                      </span>
                      <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-1 rounded-md">
                        Papan Tombol Virtual
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center font-sans">
                    <span className="text-[11px] text-gray-400">Arkad Retro</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      Mulai Main <Play className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Box 3: Nokia Bounce Classic */}
              <div 
                onClick={() => {
                  setActiveSubGame("bounce");
                  playSynthesizerNotes([523, 659, 783], "sine", 0.25, 0.2);
                }}
                className="group relative bg-white dark:bg-gray-800 rounded-3xl border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col h-full"
              >
                {/* Visual Thumbnail */}
                <div className="h-48 relative overflow-hidden bg-rose-950 flex items-center justify-center">
                  {/* Grid background effect */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
                  <span className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow">
                    Game Legendaris
                  </span>
                  <div className="text-center text-red-500 space-y-2 select-none z-10 animate-bounce">
                    <span className="text-7xl block">🔴</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <span className="text-2xl font-display font-medium">🔴 Bounce Classic</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed font-sans">
                      Rasakan keseruan petualangan bola merah Nokia Bounce klasik! Lewati 20 tingkat kesulitan tantangan yang menegangkan, hindari duri paku, dan lompatlah menuju garis akhir.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 font-sans">
                      <span className="text-[10px] font-semibold bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-350 px-2 py-1 rounded-md">
                        20 Level Menantang
                      </span>
                      <span className="text-[10px] font-semibold bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-350 px-2 py-1 rounded-md">
                        Virtual Controls & Keyboard
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center font-sans">
                    <span className="text-[11px] text-gray-400">Fisika Riil</span>
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      Mulai Main <Play className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* GAME SCREEN 1: JIGSAW PUZZLE (USER REQUESTED CORE PRECISE SYSTEM) */}
        {/* ========================================================================= */}
        {activeSubGame === "jigsaw" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start animate-fadeIn">
            
            {/* Control Panel side columns */}
            <div className="lg:col-span-1 space-y-4">
              
              {/* Image & Preset selection container */}
              <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-150 dark:border-gray-750 shadow-sm space-y-4">
                
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#0284c7] font-display mb-1">Metode Gambar</h3>
                  <p className="text-[10px] text-gray-400 leading-tight">Unggah foto liburan Anda sendiri atau pilih galeri Belitung!</p>
                </div>

                {/* File Upload Selector box */}
                <div className="relative border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-center hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition-colors group cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="space-y-1">
                    <Upload className="w-6 h-6 mx-auto text-blue-500 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-semibold text-gray-800 dark:text-white block">Upload Gambar Sendiri</span>
                    <span className="text-[9px] text-gray-400 block leading-none">JPG, PNG, WEBP dari folder</span>
                  </div>
                </div>

                {/* Standard presets list */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Atau pilih gambar default:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DEFAULT_IMAGES.map((img) => (
                      <button
                        key={img.id}
                        onClick={() => {
                          setPuzzleImage(img.url);
                          playSynthesizerNotes([293, 392], "sine", 0.15, 0.15);
                        }}
                        className={`p-1 rounded-xl overflow-hidden border-2 relative group focus:outline-none ${
                          puzzleImage === img.url ? "border-blue-500" : "border-transparent"
                        }`}
                        title={img.name}
                      >
                        <img 
                          referrerPolicy="no-referrer"
                          src={img.url} 
                          alt={img.name} 
                          className="h-12 w-full object-cover rounded-lg group-hover:scale-105 transition-transform" 
                        />
                        <div className="absolute inset-0 bg-black/40 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[9px] text-center font-bold px-1 truncate w-full">{img.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Levels difficulty box selector */}
                <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Tingkat Kesulitan:</span>
                  <div className="grid grid-cols-2 gap-1.5 font-mono">
                    {[
                      { l: 3, label: "Easy (3x3)" },
                      { l: 5, label: "Medium (5x5)" },
                      { l: 8, label: "Hard (8x8)" },
                      { l: 10, label: "Expert (10x10)" }
                    ].map((mode) => (
                      <button
                        key={mode.l}
                        onClick={() => {
                          setDifficulty(mode.l);
                          playSynthesizerNotes([330, 440], "sine", 0.15, 0.15);
                        }}
                        className={`text-[10px] font-bold py-1.5 px-2 rounded-xl transition-all border ${
                          difficulty === mode.l
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "bg-gray-50 border-gray-200 dark:bg-gray-900/60 dark:border-gray-700 dark:text-gray-305 hover:bg-gray-100"
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* STATS INFOGRAPHS CONTAINER */}
              <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl border border-gray-150 dark:border-gray-750 shadow-sm space-y-4">
                
                <div className="flex justify-between items-center pb-2 border-b border-gray-110 dark:border-gray-750">
                  <h4 className="text-xs font-bold font-display text-gray-900 dark:text-white uppercase">Informasi Permainan</h4>
                  <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full animate-ping animate-duration-1000" />
                </div>

                <div className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400 font-sans">
                  
                  <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-950 rounded-xl">
                    <span className="flex items-center gap-1.5">
                      <Hourglass className="w-3.5 h-3.5 text-blue-500" /> Total Waktu:
                    </span>
                    <strong className="text-sm font-black text-gray-900 dark:text-white font-mono">
                      {formatTime(puzzleTime)}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-950 rounded-xl">
                    <span className="flex items-center gap-1.5">
                      <ListOrdered className="w-3.5 h-3.5 text-blue-500" /> Jumlah Langkah:
                    </span>
                    <strong className="text-sm font-black text-gray-900 dark:text-white font-mono">
                      {puzzleMoves} Langkah
                    </strong>
                  </div>

                  {/* High Scores tracking label */}
                  {bestScore && (
                    <div className="p-2 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100/50 dark:border-amber-900/20 rounded-xl space-y-1">
                      <span className="text-[9px] uppercase font-bold text-amber-700 dark:text-amber-400 block tracking-wider">REKOR TERBAIK ({difficulty}x{difficulty}):</span>
                      <div className="flex justify-between items-center text-[11px] text-amber-900 dark:text-amber-200">
                        <span>Waktu: <strong>{formatTime(bestScore.time)}</strong></span>
                        <span>Langkah: <strong>{bestScore.moves}</strong></span>
                      </div>
                    </div>
                  )}

                  {/* Playback progress bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] font-bold text-gray-500">
                      <span>Kelengkapan Puzzle:</span>
                      <strong className="text-blue-600 dark:text-blue-400 font-bold">{calculateProgress()}%</strong>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-950 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${calculateProgress()}%` }} />
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Main Interactive Jigsaw Grid Sandbox Column */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* TOP ACTIONS ROW BUTTONS */}
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-150 dark:border-gray-750 shadow-sm flex flex-wrap items-center justify-between gap-3">
                
                <div className="flex gap-2 items-center flex-wrap">
                  {/* Shuffle / acak ulang */}
                  <button
                    type="button"
                    onClick={() => generatePuzzle(difficulty)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer flex items-center gap-1.5"
                    title="Acak Ulang Chunks"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Acak Ulang (Shuffle)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPuzzleTime(0);
                      setPuzzleMoves(0);
                      setPuzzleCompleted(false);
                      setIsPuzzleRunning(true);
                      setSelectedPieceIndex(null);
                      generatePuzzle(difficulty);
                    }}
                    className="px-3.5 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800 text-gray-700 dark:text-white rounded-xl text-xs font-bold border cursor-pointer"
                  >
                    Mulai Baru
                  </button>
                </div>

                <div className="flex gap-2 items-center">
                  
                  {/* Eye preview toggle button */}
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      showPreview 
                        ? "bg-amber-100 border-amber-200 text-amber-800" 
                        : "bg-white dark:bg-gray-900 text-gray-500 border-gray-100"
                    }`}
                  >
                    {showPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    <span>Preview Asli</span>
                  </button>

                  {/* Sound activation control */}
                  <button
                    type="button"
                    onClick={toggleAudio}
                    className={`p-2 rounded-xl border ${audioActive ? 'bg-blue-50 text-blue-600 dark:bg-slate-900 dark:text-blue-400' : 'bg-gray-100 border-gray-200 text-gray-400'} transition-all`}
                    title="Suara Game"
                  >
                    {audioActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  </button>

                </div>

              </div>

              {/* JIGSAW PLAYBOARD BOX CONTAINER */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                
                {/* 1. Large playing board Grid */}
                <div className="md:col-span-3">
                  <div 
                    className="relative w-full aspect-square md:max-w-2xl bg-gray-100 dark:bg-slate-900 rounded-3xl border-4 border-dashed border-gray-200 dark:border-gray-800 p-2 overflow-hidden shadow-inner flex"
                  >
                    {puzzleCompleted ? (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-center z-20 animate-fadeIn p-6">
                        <Award className="w-16 h-16 text-amber-500 animate-bounce" />
                        <h2 className="text-2xl font-black text-white font-display mt-4">Selamat! Puzzle Selesai! 🎉</h2>
                        <p className="text-sm text-gray-350 max-w-sm mt-1 mb-6">
                          Anda berhasil merapikan kembali foto pantai legendaris ini hanya dalam <strong className="text-white">{puzzleMoves} langkah</strong> dan waktu <strong className="text-white">{formatTime(puzzleTime)}</strong>.
                        </p>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => generatePuzzle(difficulty)}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Main Lagi
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {/* Pieces Grid Container */}
                    <div 
                      className="grid w-full h-full gap-[2px] rounded-2xl overflow-hidden bg-gray-250 dark:bg-slate-950 relative"
                      style={{
                        gridTemplateColumns: `repeat(${difficulty}, 1fr)`,
                        gridTemplateRows: `repeat(${difficulty}, 1fr)`
                      }}
                    >
                      {pieces.map((piece, index) => {
                        const cellWidth = 100 / difficulty;
                        const cellHeight = 100 / difficulty;
                        
                        // Slicing offset calculations
                        const offsetLeft = (piece.correctIndex % difficulty) * cellWidth;
                        const offsetTop = Math.floor(piece.correctIndex / difficulty) * cellHeight;
                        
                        const isSelected = selectedPieceIndex === index;
                        const isCorrectlyPlaced = piece.correctIndex === piece.currentIndex;

                        return (
                          <div
                            key={piece.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, index)}
                            onClick={() => handlePieceClick(index)}
                            className={`relative aspect-square cursor-pointer transition-transform border overflow-hidden ${
                              isSelected 
                                ? "ring-4 ring-offset-2 ring-blue-500 border-transparent scale-95 z-10" 
                                : "hover:scale-[1.01] border-white/10"
                            }`}
                          >
                            {/* Inner sliced segment graphic representing image element */}
                            <div
                              style={{
                                backgroundImage: `url(${puzzleImage})`,
                                backgroundSize: `${difficulty * 100}% ${difficulty * 100}%`,
                                backgroundPosition: `${offsetLeft}% ${offsetTop}%`,
                                width: "100%",
                                height: "100%"
                              }}
                            />

                            {/* Small validation glow circle indicator */}
                            {isCorrectlyPlaced && isPuzzleRunning && (
                              <span className="absolute bottom-1 right-1 p-1 bg-green-500/80 rounded-full text-white shadow-md z-1 pointer-events-none scale-75">
                                <Check className="w-2.5 h-2.5 font-extrabold" />
                              </span>
                            )}

                            {/* Hover indices to assist simple players */}
                            <div className="absolute inset-0 bg-black/10 hover:bg-transparent transition-colors duration-100" />
                          </div>
                        );
                      })}
                    </div>

                  </div>

                  {/* UI Action Tutorial prompt bar */}
                  <div className="p-3 bg-blue-50/50 dark:bg-slate-900 border border-blue-100/30 rounded-2xl flex items-center gap-3 mt-4 text-xs text-blue-800 dark:text-blue-300">
                    <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
                    <span><strong>Cara Pengoperasian:</strong> Klik satu kepingan untuk menyeleksinya, lalu klik kepingan lainnya untuk menukar posisinya! Anda juga bisa langsung menyeretnya (drag & drop) di komputer.</span>
                  </div>
                </div>

                {/* 2. Side Original Image Preview banner list */}
                <div className="md:col-span-1 space-y-4">
                  {showPreview && (
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl border border-gray-150 dark:border-gray-750 shadow-sm space-y-2 animate-fadeIn">
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">Gambar Acuan Asli:</span>
                      <div className="relative aspect-square max-w-[200px] overflow-hidden rounded-xl border-4 border-white dark:border-gray-900 shadow">
                        <img 
                          referrerPolicy="no-referrer"
                          src={puzzleImage} 
                          alt="Puzzle Reference Match" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <p className="text-[10px] text-gray-500 leading-tight">Susun kepingan acak di sebelah kiri agar membentuk gambar pantai tropis di atas.</p>
                    </div>
                  )}

                  {/* Info helper regarding Local Storage */}
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200/50 dark:border-gray-750 rounded-3xl text-[11px] text-gray-500 leading-relaxed font-sans">
                    <span className="font-extrabold text-[#0284c7] block uppercase text-[10px] mb-1 font-display">Teringat Otomatis</span>
                    Progres, level kesulitan, serta skor rekormu disimpan secara aman langsung di Local Storage browser Anda secara offline!
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}




        {/* ========================================================================= */}
        {/* GAME SCREEN 3: SNAKE RETRO NOKIA */}
        {/* ========================================================================= */}
        {activeSubGame === "snake" && (
          <div className="animate-fadeIn">
            <SnakeGame />
          </div>
        )}

        {/* ========================================================================= */}
        {/* GAME SCREEN 4: BOUNCE CLASSIC NOKIA */}
        {/* ========================================================================= */}
        {activeSubGame === "bounce" && (
          <div className="animate-fadeIn">
            <BounceGame />
          </div>
        )}

      </div>
    </div>
  );
}
