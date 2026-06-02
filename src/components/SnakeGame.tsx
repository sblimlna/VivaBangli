import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  RotateCcw, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Settings, 
  Gamepad2, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight,
  Info,
  Calendar,
  Clock,
  Battery,
  Wifi,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Home
} from "lucide-react";

// Types
type ScreenState = "power_off" | "boot" | "menu" | "playing" | "game_over" | "stats" | "difficulty" | "mode_select" | "about";
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Difficulty = "BEGINNER" | "NORMAL" | "EXPERT" | "MASTER";
type GameMode = "CLASSIC" | "SNAKE_II" | "ENDLESS";

interface Position {
  x: number;
  y: number;
}

export default function SnakeGame() {
  // Dimensions for Nokia screen (ratio of 20 cols x 15 rows is perfect for retro feeling)
  const GRID_COLS = 20;
  const GRID_ROWS = 15;

  // Active Screens
  const [screen, setScreen] = useState<ScreenState>("power_off");
  
  // Game Configuration & Status
  const [difficulty, setDifficulty] = useState<Difficulty>("NORMAL");
  const [gameMode, setGameMode] = useState<GameMode>("SNAKE_II");
  const [lcdTheme, setLcdTheme] = useState<"green" | "amber" | "blue">("green");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Snake states
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 7 },
    { x: 10, y: 8 },
    { x: 10, y: 9 }
  ]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>("UP");
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  // Navigation index in menu
  const [menuIndex, setMenuIndex] = useState<number>(0);

  // Dynamic real-time clock
  const [currentTime, setCurrentTime] = useState<string>("12:00");

  // Persistent Statistics
  const [highScore, setHighScore] = useState<number>(0);
  const [gamesPlayed, setGamesPlayed] = useState<number>(0);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [maxSnakeLength, setMaxSnakeLength] = useState<number>(3);

  // References
  const lastDirection = useRef<Direction>("UP");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gameIntervalRef = useRef<any>(null);
  const bootTimerRef = useRef<any>(null);

  // Menu items list
  const MENU_ITEMS = [
    { name: "Mulai Game", cmd: "start" },
    { name: "Pilih Mode Game", cmd: "mode_select" },
    { name: "Tingkat Kesulitan", cmd: "difficulty" },
    { name: "Memori / Statistik", cmd: "stats" },
    { name: "Suara: ", cmd: "sound_toggle" },
    { name: "Tentang", cmd: "about" }
  ];

  // Dynamic injected retro font styling load
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=VT323&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Sync Clock Helper
  useEffect(() => {
    const syncTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, "0");
      const mins = now.getMinutes().toString().padStart(2, "0");
      setCurrentTime(`${hrs}:${mins}`);
    };
    syncTime();
    const clockInterval = setInterval(syncTime, 15000);
    return () => clearInterval(clockInterval);
  }, []);

  // Load High Score Stats from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem("nokia_snake_high_score");
    const savedGamesPlayed = localStorage.getItem("nokia_snake_games_played");
    const savedTotalScore = localStorage.getItem("nokia_snake_total_score");
    const savedMaxLength = localStorage.getItem("nokia_snake_max_length");

    if (savedHighScore) setHighScore(parseInt(savedHighScore, 10));
    if (savedGamesPlayed) setGamesPlayed(parseInt(savedGamesPlayed, 10));
    if (savedTotalScore) setTotalScore(parseInt(savedTotalScore, 10));
    if (savedMaxLength) setMaxSnakeLength(parseInt(savedMaxLength, 10));
  }, []);

  // Web Audio Synthesizer init helper
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  // Direct beep producer
  const playBeep = (freqs: number[], type: OscillatorType = "square", duration = 0.12, volume = 0.12) => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === "suspended") return;

    try {
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume / freqs.length, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.04);
        osc.stop(ctx.currentTime + duration + idx * 0.04);
      });
    } catch (e) {}
  };

  // Preset nostalgic melodies helpers
  const soundClick = () => playBeep([1000], "square", 0.04, 0.06);
  const soundMoveMenu = () => playBeep([880], "square", 0.05, 0.05);
  const soundEat = () => playBeep([1400, 1800], "square", 0.14, 0.08);
  const soundPause = () => playBeep([660, 885], "square", 0.15, 0.07);

  // Classic Nokia Tune for the boot screen!
  const playNokiaBootTune = () => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    
    // Nokia Tune frequencies and durations arpeggio (E5, D5, F#4, G#4, C#5, B4, D4, E4, B4, A4, C#4, E4, A4)
    const melody = [
      { f: 659, d: 0.12 }, // E5
      { f: 587, d: 0.12 }, // D5
      { f: 370, d: 0.24 }, // F#4
      { f: 415, d: 0.24 }, // G#4
      { f: 554, d: 0.12 }, // C#5
      { f: 494, d: 0.12 }, // B4
      { f: 294, d: 0.24 }, // D4
      { f: 330, d: 0.24 }, // E4
      { f: 494, d: 0.12 }, // B4
      { f: 440, d: 0.12 }, // A4
      { f: 277, d: 0.24 }, // C#4
      { f: 330, d: 0.24 }, // E4
      { f: 440, d: 0.48 }  // A4
    ];

    let accum = 0.05;
    melody.forEach((note) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(note.f, now + accum);
      gain.gain.setValueAtTime(0.04, now + accum);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + accum + note.d - 0.01);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + accum);
      osc.stop(now + accum + note.d);
      accum += note.d + 0.02;
    });
  };

  // Sad Nokia GameOver sound arpeggio
  const playNokiaGameOverTune = () => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;

    const melody = [
      { f: 440, d: 0.15 },
      { f: 349, d: 0.15 },
      { f: 294, d: 0.15 },
      { f: 220, d: 0.3 }
    ];

    let accum = 0;
    melody.forEach(note => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(note.f, now + accum);
      gain.gain.setValueAtTime(0.05, now + accum);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + accum + note.d - 0.01);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + accum);
      osc.stop(now + accum + note.d);
      accum += note.d;
    });
  };

  // Turn On Phone (Trigger Bootup Sequence)
  const powerOnMobileDevice = () => {
    initAudio();
    setScreen("boot");
    soundClick();
    
    // Play Iconic tune with a slight delay so audio context settles
    setTimeout(() => {
      playNokiaBootTune();
    }, 450);

    // Fade to menu after hands animation completes
    if (bootTimerRef.current) clearTimeout(bootTimerRef.current);
    bootTimerRef.current = setTimeout(() => {
      setScreen("menu");
    }, 4200);
  };

  // Turn Off Phone
  const powerOffMobileDevice = () => {
    soundClick();
    setScreen("power_off");
    setIsPaused(false);
    if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    if (bootTimerRef.current) clearTimeout(bootTimerRef.current);
  };

  // Speed mapping based on difficulty
  const getSpeedMs = (): number => {
    const baseSpeeds = {
      BEGINNER: 250,
      NORMAL: 160,
      EXPERT: 100,
      MASTER: 65
    };
    const base = baseSpeeds[difficulty];
    
    // Mode Snake II speeds up slightly as length grows to make it arcade-like
    if (gameMode === "SNAKE_II" && score > 0) {
      const speedup = Math.min(25, Math.floor(score / 3)); 
      return Math.max(45, base - speedup);
    }
    return base;
  };

  // Generate new food coordinate
  const generateNewFoodPosition = (currentSnake: Position[]) => {
    let randX = 0;
    let randY = 0;
    let isOnSnake = true;
    let attempts = 0;

    while (isOnSnake && attempts < 100) {
      randX = Math.floor(Math.random() * GRID_COLS);
      randY = Math.floor(Math.random() * GRID_ROWS);
      isOnSnake = currentSnake.some(seg => seg.x === randX && seg.y === randY);
      attempts++;
    }

    setFood({ x: randX, y: randY });
  };

  // Start Actual Game Match
  const triggerMatchStart = () => {
    soundClick();
    setScreen("playing");
    setScore(0);
    setIsPaused(false);
    
    const initialSnake = [
      { x: 10, y: 7 },
      { x: 10, y: 8 },
      { x: 10, y: 9 }
    ];
    setSnake(initialSnake);
    setDirection("UP");
    lastDirection.current = "UP";
    generateNewFoodPosition(initialSnake);
  };

  // Handle Game Over
  const terminateGameMatch = (finalSnake: Position[], finalScore: number) => {
    playNokiaGameOverTune();
    setScreen("game_over");

    // Persist scores
    const updatedGamesPlayed = gamesPlayed + 1;
    setGamesPlayed(updatedGamesPlayed);
    localStorage.setItem("nokia_snake_games_played", updatedGamesPlayed.toString());

    const updatedTotalScore = totalScore + finalScore;
    setTotalScore(updatedTotalScore);
    localStorage.setItem("nokia_snake_total_score", updatedTotalScore.toString());

    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem("nokia_snake_high_score", finalScore.toString());
    }

    if (finalSnake.length > maxSnakeLength) {
      setMaxSnakeLength(finalSnake.length);
      localStorage.setItem("nokia_snake_max_length", finalSnake.length.toString());
    }
  };

  // Central Direction Command
  const registerKeyPressCommand = (newDir: Direction) => {
    if (screen !== "playing" || isPaused) return;

    // Prevent immediate reverse crashes
    const curLast = lastDirection.current;
    if (newDir === "UP" && curLast === "DOWN") return;
    if (newDir === "DOWN" && curLast === "UP") return;
    if (newDir === "LEFT" && curLast === "RIGHT") return;
    if (newDir === "RIGHT" && curLast === "LEFT") return;

    setDirection(newDir);
    playBeep([600], "square", 0.02, 0.02); // faint nokia tick sound
  };

  // Keyboard Event Hooks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key;

      if (screen === "power_off") {
        if (k === "Enter" || k === " " || k === "ArrowUp" || k === "ArrowDown") {
          powerOnMobileDevice();
        }
        return;
      }

      // Playing Controls
      if (screen === "playing") {
        if (k === "ArrowUp" || k.toLowerCase() === "w" || k === "2") {
          e.preventDefault();
          registerKeyPressCommand("UP");
        } else if (k === "ArrowDown" || k.toLowerCase() === "s" || k === "8") {
          e.preventDefault();
          registerKeyPressCommand("DOWN");
        } else if (k === "ArrowLeft" || k.toLowerCase() === "a" || k === "4") {
          e.preventDefault();
          registerKeyPressCommand("LEFT");
        } else if (k === "ArrowRight" || k.toLowerCase() === "d" || k === "6") {
          e.preventDefault();
          registerKeyPressCommand("RIGHT");
        } else if (k === "Space" || k === " " || k.toLowerCase() === "p" || k === "5") {
          e.preventDefault();
          setIsPaused(prev => {
            soundPause();
            return !prev;
          });
        }
        return;
      }

      // Menu Controls
      if (screen === "menu") {
        if (k === "ArrowUp" || k.toLowerCase() === "w" || k === "2") {
          e.preventDefault();
          soundMoveMenu();
          setMenuIndex(prev => (prev === 0 ? MENU_ITEMS.length - 1 : prev - 1));
        } else if (k === "ArrowDown" || k.toLowerCase() === "s" || k === "8") {
          e.preventDefault();
          soundMoveMenu();
          setMenuIndex(prev => (prev === MENU_ITEMS.length - 1 ? 0 : prev + 1));
        } else if (k === "Enter" || k === " " || k === "5" || k === "0") {
          e.preventDefault();
          handleMenuExecuteAction(MENU_ITEMS[menuIndex].cmd);
        }
        return;
      }

      // Options Menu Back keys
      if (["stats", "difficulty", "mode_select", "about", "game_over"].includes(screen)) {
        if (k === "Escape" || k === "Backspace" || k === "c" || k === "C") {
          soundClick();
          setScreen("menu");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [screen, isPaused, menuIndex, direction, difficulty, gameMode, soundEnabled, score, snake]);

  // Execute Menu Actions
  const handleMenuExecuteAction = (cmd: string) => {
    soundClick();
    if (cmd === "start") {
      triggerMatchStart();
    } else if (cmd === "mode_select") {
      setScreen("mode_select");
    } else if (cmd === "difficulty") {
      setScreen("difficulty");
    } else if (cmd === "stats") {
      setScreen("stats");
    } else if (cmd === "sound_toggle") {
      setSoundEnabled(s => !s);
    } else if (cmd === "about") {
      setScreen("about");
    }
  };

  // Main Live Game loop tick Hook
  useEffect(() => {
    if (screen !== "playing" || isPaused) {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
      return;
    }

    const doTick = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        lastDirection.current = direction;

        // Position changes
        switch (direction) {
          case "UP": head.y -= 1; break;
          case "DOWN": head.y += 1; break;
          case "LEFT": head.x -= 1; break;
          case "RIGHT": head.x += 1; break;
        }

        // Dinding limits checking based on game mode
        const outOfBounds = head.x < 0 || head.x >= GRID_COLS || head.y < 0 || head.y >= GRID_ROWS;
        if (outOfBounds) {
          if (gameMode === "CLASSIC") {
            // Classic Nokia dies on walls
            terminateGameMatch(prevSnake, score);
            return prevSnake;
          } else {
            // Snake II wrapping sides
            head.x = (head.x + GRID_COLS) % GRID_COLS;
            head.y = (head.y + GRID_ROWS) % GRID_ROWS;
          }
        }

        // Tail crash check
        const bitTail = prevSnake.slice(0, -1).some(seg => seg.x === head.x && seg.y === head.y);
        if (bitTail) {
          terminateGameMatch(prevSnake, score);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Did eat food?
        if (head.x === food.x && head.y === food.y) {
          soundEat();
          const basePoint = difficulty === "MASTER" ? 25 : difficulty === "EXPERT" ? 18 : difficulty === "NORMAL" ? 10 : 5;
          setScore(s => s + basePoint);
          generateNewFoodPosition(newSnake);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    gameIntervalRef.current = setInterval(doTick, getSpeedMs());
    return () => clearInterval(gameIntervalRef.current);
  }, [screen, isPaused, direction, food, gameMode, score, difficulty]);

  // Clean Statistics
  const handleClearScoreMemory = () => {
    soundClick();
    setHighScore(0);
    setGamesPlayed(0);
    setTotalScore(0);
    setMaxSnakeLength(3);
    localStorage.removeItem("nokia_snake_high_score");
    localStorage.removeItem("nokia_snake_games_played");
    localStorage.removeItem("nokia_snake_total_score");
    localStorage.removeItem("nokia_snake_max_length");
  };

  // Fetch backlight stylings
  const getLcdColorStyles = () => {
    const themes = {
      green: {
        bg: "bg-[#8b966c]",
        border: "border-[#626d47]",
        text: "text-[#101905]",
        textMuted: "text-[#394621]",
        pixelSnake: "bg-[#101905] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]",
        pixelFood: "bg-[#101905] animate-pulse rounded-none shadow-[0_0.4px_1.5px_rgba(0,0,0,0.85)]",
        pixelBlank: "bg-[#848f65]/25 border-[#848f65]/5 border-[0.5px]",
        overlay: "rgba(16, 25, 5, 0.08)"
      },
      amber: {
        bg: "bg-[#dca134]",
        border: "border-[#9d6f1a]",
        text: "text-[#341b00]",
        textMuted: "text-[#6c4110]",
        pixelSnake: "bg-[#271400] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]",
        pixelFood: "bg-[#271400] animate-pulse rounded-none shadow-[0_0.4px_1.5px_rgba(0,0,0,0.85)]",
        pixelBlank: "bg-[#d0952a]/25 border-[#d0952a]/5 border-[0.5px]",
        overlay: "rgba(39, 20, 0, 0.08)"
      },
      blue: {
        bg: "bg-[#a5f3fc]",
        border: "border-[#0e7490]",
        text: "text-[#0f172a]",
        textMuted: "text-[#334155]",
        pixelSnake: "bg-[#0f172a] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]",
        pixelFood: "bg-[#0f172a] animate-pulse rounded-none shadow-[0_0.4px_1.5px_rgba(0,0,0,0.85)]",
        pixelBlank: "bg-[#22d3ee]/25 border-[#22d3ee]/5 border-[0.5px]",
        overlay: "rgba(15, 23, 42, 0.08)"
      }
    };
    return themes[lcdTheme];
  };

  const currentTheme = getLcdColorStyles();

  return (
    <div className="w-full max-w-5xl mx-auto my-2 p-2 select-none font-sans text-white bg-slate-950 border border-slate-900 rounded-3xl shadow-2xl">
      
      {/* Top Console Row info */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-900 pb-4 p-4 gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-indigo-600/10 rounded-2xl text-indigo-400 animate-pulse">
            <Gamepad2 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg md:text-xl font-black tracking-tight text-white flex items-center gap-2">
              Snake 3310 Classic <span className="text-emerald-400 bg-emerald-950/55 text-[10px] px-2 py-0.5 rounded-full uppercase font-black tracking-wider">Emulator HP Nokia</span>
            </h2>
            <p className="text-xs text-slate-400 font-medium">Bermain game Snake II ikonik tahun 2000-an dengan bodi replika nokia 3310 yang presisi!</p>
          </div>
        </div>

        {/* Casing Background Switchers */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-xs text-slate-400 bg-slate-900 p-1.5 rounded-xl flex items-center gap-2">
            <span>Tema LCD:</span>
            <div className="flex gap-1.5">
              {(["green", "amber", "blue"] as const).map(color => (
                <button
                  key={color}
                  onClick={() => {
                    setLcdTheme(color);
                    soundClick();
                  }}
                  className={`w-4 h-4 rounded-full border border-black/50 cursor-pointer ${
                    color === "green" ? "bg-[#8b966c]" : color === "amber" ? "bg-[#dca134]" : "bg-[#a5f3fc]"
                  } ${lcdTheme === color ? 'ring-2 ring-indigo-500' : ''}`}
                  title={`LCD ${color}`}
                />
              ))}
            </div>
          </div>

          <button
            onClick={() => setSoundEnabled(s => !s)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              soundEnabled 
                ? "bg-emerald-650/40 border-emerald-500 text-emerald-400 animate-pulse" 
                : "bg-slate-900 border-slate-800 text-slate-400"
            }`}
            title="Efek Suara Nokia"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 items-start">
        
        {/* Left Instruction Panel */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Nostalgic Instructions manual card */}
          <div className="p-5 bg-slate-900/40 border border-slate-900 rounded-2xl space-y-4">
            <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>Cara Mengemudi</span>
            </h3>
            
            <div className="space-y-3.5 text-xs text-slate-300 leading-relaxed font-sans">
              <p>💻 <strong>PC / Keyboard Desktop:</strong></p>
              <ul className="list-disc list-inside space-y-1 pl-1 text-slate-400">
                <li>Gunakan tombol <strong>PANAH</strong> atau <strong>W-A-S-D</strong></li>
                <li>Atau gunakan nomor Nokia: <strong>2</strong> (Atas), <strong>4</strong> (Kiri), <strong>6</strong> (Kanan), <strong>8</strong> (Bawah)</li>
                <li>Tekan tombol <strong>SPACEBAR</strong> atau nomor <strong>5</strong> untuk menjeda (Pause)</li>
              </ul>

              <p>📱 <strong>Handphone & Tablet:</strong></p>
              <p className="text-slate-400">
                Ketuk langsung ubin keypad virtual di layar. Tombol panah besar berwarna perak di bawah ubin layar juga berfungsi responsif untuk mempermudah pergerakan!
              </p>

              <div className="pt-2 border-t border-slate-800 text-[11px] text-yellow-400/90 leading-tight">
                💡 <strong>Catatan Retro:</strong> Klik tombol merah karet di bagian atas bodi ponsel Nokia untuk mematikan/menghidupkan (restart) sistem LCD.
              </div>
            </div>
          </div>

          {/* Quick Real Stats List */}
          <div className="p-5 bg-slate-900/45 border border-slate-900 rounded-2xl space-y-4 font-sans">
            <h3 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>Memori Rekor Lokal</span>
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Skor Tertinggi</span>
                <strong className="text-sm font-extrabold text-amber-400 mt-1 block">{highScore} Poin</strong>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Max Panjang</span>
                <strong className="text-sm font-extrabold text-white mt-1 block">{maxSnakeLength} Blok</strong>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Bermain</span>
                <strong className="text-sm font-bold text-white mt-1 block">{gamesPlayed} Kali</strong>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Rata-rata Skor</span>
                <strong className="text-sm font-bold text-white mt-1 block">
                  {gamesPlayed > 0 ? Math.round(totalScore / gamesPlayed) : 0} Poin
                </strong>
              </div>
            </div>

            <button
              onClick={handleClearScoreMemory}
              className="w-full py-2 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 text-rose-400 rounded-xl text-[10.5px] font-bold cursor-pointer transition-colors"
            >
              Reset Semua Memori Skor
            </button>
          </div>

        </div>

        {/* Center: Simulated Ultra high-fidelity Nokia 3310 Chassis */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center py-2 relative">
          
          {/* Top power rubber button of 3310 */}
          <button
            onClick={() => {
              if (screen === "power_off") {
                powerOnMobileDevice();
              } else {
                powerOffMobileDevice();
              }
            }}
            className="w-10 h-2 bg-rose-600 hover:bg-rose-500 active:scale-95 rounded-t-full relative z-30 shadow-md border-x border-rose-700/85 mb-[-1px] select-none cursor-pointer"
            title="Sakelar Power Nokia (Top Button)"
          />

          {/* Core Body shell casing of Nokia 3310 */}
          <div className="relative w-full max-w-[340px] xs:max-w-[365px] bg-[#293557] rounded-[52px] p-4.5 shadow-2xl border-[3.5px] border-[#384a77] flex flex-col items-center">
            
            {/* Visual silver speaker horizontal slit */}
            <div className="w-14 h-4 bg-[#1a233a] rounded-full border-b border-slate-600 flex justify-center items-center mt-3 mb-4 shadow-inner relative select-none">
              <span className="w-8 h-[2px] bg-slate-500 rounded-full" />
              {/* Fake notification led */}
              <span className="absolute right-2 top-1 w-1 h-1 bg-emerald-500/80 rounded-full animate-ping" />
            </div>

            {/* Gray/White Bezel surround frame around LCD screen */}
            <div className="w-full bg-[#cbd5e1] rounded-2xl p-3.5 border border-slate-400 bg-gradient-to-b from-[#cbd5e1] to-[#94a3b8] shadow-md flex flex-col items-center relative select-none">
              
              {/* printed NOKIA brand slogan logo text and dual slanted curves */}
              <div className="text-[11px] font-black tracking-widest text-[#1e293b] font-mono uppercase mb-2 select-none">
                N O K I A
              </div>

              {/* The Nokia Monochrome yellowish-green LCD display screen window */}
              <div className={`relative w-full overflow-hidden rounded-md border-[4px] ${currentTheme.border} ${currentTheme.bg} p-2 flex flex-col shadow-inner transition-colors duration-200 select-none`}>
                
                {/* Horizontal scanline noise background overlay pattern */}
                <div 
                  className="absolute inset-0 z-1 pointer-events-none opacity-[0.09]"
                  style={{
                    backgroundColor: "transparent",
                    backgroundImage: `repeating-linear-gradient(0deg, #101905, #101905 1px, transparent 1px, transparent 4px)`
                  }}
                />

                {/* LCD Displays */}
                {screen === "power_off" && (
                  <div className="h-[210px] bg-black/95 flex flex-col items-center justify-center text-center p-4">
                    <span className="text-2xl animate-pulse text-zinc-650">📴</span>
                    <h4 className="text-zinc-500 font-mono text-xs font-black uppercase mt-2 tracking-wide leading-none">Ponsel Mati</h4>
                    <p className="text-[9.5px] text-zinc-500 font-mono mt-2 leading-tight max-w-[140px]">
                      Klik tombol power merah karet di bagian atas handphone untuk menyalakan!
                    </p>
                  </div>
                )}

                {screen === "boot" && (
                  <div className={`h-[210px] flex flex-col justify-between items-center text-center p-3 font-mono ${currentTheme.text} relative`}>
                    {/* Signal status levels during boot */}
                    <div className="flex justify-between w-full text-[9px] font-bold">
                      <span>NOKIA</span>
                      <span>BOOTING</span>
                    </div>

                    {/* Classic Shaking Hands Vector */}
                    <div className="flex-1 flex flex-col items-center justify-center w-full relative h-16 pt-2 overflow-hidden">
                      <div className="flex justify-center items-center gap-1">
                        {/* CSS animated dual shake hands representations */}
                        <motion.span 
                          initial={{ x: -70, rotate: 18 }}
                          animate={{ x: -2, rotate: 0 }}
                          transition={{ duration: 1.5, delay: 0.2 }}
                          className="text-4xl"
                        >
                          🤝
                        </motion.span>
                        <motion.span 
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: [0, 1, 0, 1], scale: 1 }}
                          transition={{ duration: 1.2, delay: 1.8 }}
                          className="text-amber-650 absolute z-10 font-bold bg-[#101905]/5 p-0.5"
                        >
                          ✨
                        </motion.span>
                      </div>
                      
                      <motion.strong 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.2, duration: 0.8 }}
                        className="text-xs font-black uppercase tracking-widest mt-2 font-mono scroll-mb-1"
                      >
                        SNAKE II
                      </motion.strong>

                      <motion.span 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.8, duration: 0.8 }}
                        className="text-[9px] uppercase font-bold tracking-tight text-slate-700/90 mt-1"
                      >
                        Nokia connecting people
                      </motion.span>
                    </div>

                    {/* LCD mock retro loading dot bar */}
                    <div className="w-[100px] h-2 border border-current p-0.5 flex">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3.5, ease: "easeInOut" }}
                        className="bg-current h-full"
                      />
                    </div>
                  </div>
                )}

                {screen === "menu" && (
                  <div className={`h-[210px] flex flex-col ${currentTheme.text} font-mono relative leading-none`}>
                    
                    {/* Status Top bar (Signal (L), Menu Title (C), Clock (R), Battery (R)) */}
                    <div className={`flex justify-between items-center text-[9px] font-bold border-b ${currentTheme.border} pb-1 mb-1 relative z-5 select-none`}>
                      <span className="flex items-center gap-0.5">📶 3310</span>
                      <span className="font-extrabold uppercase text-[10px]">SNAKE II</span>
                      <span className="flex items-center gap-1">
                        <span>{currentTime}</span>
                        <span>🔋</span>
                      </span>
                    </div>

                    {/* Scrolling Nokia list view */}
                    <div className="flex-1 flex flex-col justify-between overflow-hidden py-1">
                      
                      {/* Interactive Selection box */}
                      <div className="space-y-1">
                        {MENU_ITEMS.map((item, idx) => {
                          const isSelected = idx === menuIndex;
                          
                          let displayLabel = item.name;
                          if (item.cmd === "sound_toggle") {
                            displayLabel = `Suara: [${soundEnabled ? "AKTIF" : "BISU"}]`;
                          } else if (item.cmd === "difficulty") {
                            displayLabel = `Difficulty: ${difficulty}`;
                          } else if (item.cmd === "mode_select") {
                            displayLabel = `Mode: ${gameMode}`;
                          }

                          return (
                            <div
                              key={item.cmd}
                              onClick={() => {
                                setMenuIndex(idx);
                                handleMenuExecuteAction(item.cmd);
                              }}
                              className={`px-1.5 py-1 text-xs font-black cursor-pointer uppercase transition-colors select-none flex items-center justify-between rounded-sm ${
                                isSelected 
                                  ? `${currentTheme.pixelSnake === 'bg-[#101905] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#101905] text-[#8b966c]' : currentTheme.pixelSnake === 'bg-[#271400] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#271400] text-[#dca134]' : 'bg-[#0f172a] text-[#a5f3fc]'} font-extrabold`
                                  : "bg-transparent text-current"
                              }`}
                            >
                              <span>
                                {isSelected ? "▶ " : "  "} {displayLabel}
                              </span>
                              {isSelected && <span className="text-[10px]">◀</span>}
                            </div>
                          );
                        })}
                      </div>

                    </div>

                    {/* Visual Keys helper hint inside menu screen */}
                    <div className={`border-t ${currentTheme.border} pt-1 text-[8px] font-bold flex justify-between ${currentTheme.textMuted} uppercase`}>
                      <span>[2/W] ATAS [8/S] BWH</span>
                      <span>[5/0/OK] PILIH</span>
                    </div>

                  </div>
                )}

                {/* GAMEPLAY VIEW STATE */}
                {screen === "playing" && (
                  <div className={`h-[210px] flex flex-col ${currentTheme.text} font-mono relative leading-none`}>
                    
                    {/* Status Top bar inside LCD */}
                    <div className={`flex justify-between items-center text-[9px] font-bold border-b ${currentTheme.border} pb-0.5 select-none relative z-5`}>
                      {/* False signal vertical level bars representation */}
                      <span className="flex items-center gap-0.5">
                        <span className="text-[10px]">📶</span>
                        <strong className="text-[8px] font-bold">{gameMode === "CLASSIC" ? "SC" : gameMode === "SNAKE_II" ? "SII" : "ED"}</strong>
                      </span>
                      {/* Timer Clock */}
                      <span className="text-[10.5px] font-black tracking-tighter">
                        {currentTime}
                      </span>
                      {/* Current stats count & fake battery wrapper */}
                      <span className="flex items-center gap-1.5">
                        <span className="text-[9.5px] font-medium scale-95 border-r pr-1.5 border-current">🍏 <strong>{score}</strong></span>
                        <span className="text-[10px]">🔋</span>
                      </span>
                    </div>

                    {/* PAUSE BLOCKING SCREEN OVERLAY */}
                    {isPaused && (
                      <div className="absolute inset-x-0 top-6 bottom-0 z-20 bg-current/10 flex flex-col items-center justify-center text-center p-3">
                        <div className={`p-2 rounded-md ${currentTheme.bg} border-2 border-current shadow-md max-w-[150px]`}>
                          <p className="text-xs font-black uppercase tracking-wide">JEDA (PAUSED)</p>
                          <span className="text-[8.5px] text-slate-700 font-bold block mt-1">Tekan tombol [5] atau SPACE untuk lanjut</span>
                          <button
                            onClick={() => {
                              soundPause();
                              setIsPaused(false);
                            }}
                            className={`mt-2 w-full text-[8.5px] font-bold border border-current py-0.5 bg-[#101905]/10 hover:bg-[#101905]/20 uppercase`}
                          >
                            LANJUT (OK)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Core Grid Matrix Workspace */}
                    <div className="flex-1 mt-1 bg-transparent relative overflow-hidden">
                      <div 
                        className="grid w-full h-full"
                        style={{
                          gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
                          gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`
                        }}
                      >
                        {Array.from({ length: GRID_COLS * GRID_ROWS }).map((_, i) => {
                          const x = i % GRID_COLS;
                          const y = Math.floor(i / GRID_COLS);

                          const isSnakeSegment = snake.some(s => s.x === x && s.y === y);
                          const isHead = snake[0] && snake[0].x === x && snake[0].y === y;
                          const isFoodSegment = food.x === x && food.y === y;

                          let cellClass = currentTheme.pixelBlank;

                          if (isHead) {
                            cellClass = `${currentTheme.pixelSnake} relative z-10 scale-105 border-[0.5px] border-current/25`;
                          } else if (isSnakeSegment) {
                            cellClass = `${currentTheme.pixelSnake} scale-90 opacity-90`;
                          } else if (isFoodSegment) {
                            cellClass = `${currentTheme.pixelFood} scale-100`;
                          }

                          return (
                            <div 
                              key={i} 
                              className={`aspect-square w-full h-full relative transition-all duration-75 ${cellClass}`}
                            >
                              {/* Classic pixel eyes dots on snake head */}
                              {isHead && (
                                <div className="absolute inset-0 flex flex-col justify-around p-0.5 opacity-90">
                                  <div className="flex justify-between w-full">
                                    <span className="w-[1.8px] h-[1.8px] bg-red-400 rounded-full" />
                                    <span className="w-[1.8px] h-[1.8px] bg-red-400 rounded-full" />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Status bar displaying High Score Info */}
                    <div className={`mt-1 border-t ${currentTheme.border} pt-0.5 text-[8.5px] font-bold flex justify-between ${currentTheme.textMuted} uppercase select-none`}>
                      <span>MAX RECORD: {highScore} Pts</span>
                      <span>LEN: {snake.length}</span>
                    </div>

                  </div>
                )}

                {/* GAME OVER SCREEN OVERLAY */}
                {screen === "game_over" && (
                  <div className={`h-[210px] flex flex-col justify-between p-3 text-center ${currentTheme.text} font-mono animate-pulse-slow`}>
                    
                    <div className="space-y-1">
                      <span className="text-xl">💀</span>
                      <h4 className="text-sm font-black uppercase tracking-wider leading-none">NABRAK! GAME OVER</h4>
                      <p className="text-[9.5px] text-zinc-700/90 font-bold block mt-0.5">Ular mengalami kecelakaan keras!</p>
                    </div>

                    {/* Flash details */}
                    <div className="p-1.5 border border-current rounded bg-[#101905]/5 font-black text-xs space-y-1">
                      <div>HASIL SKORMU: <strong className="text-base text-current font-bold">{score} PTS</strong></div>
                      <div className="text-[9.5px] text-zinc-700">PANJANG AKHIR: <strong>{snake.length} BLOK</strong></div>
                    </div>

                    <div className="flex gap-1.5 pt-1">
                      <button
                        onClick={triggerMatchStart}
                        className="flex-1 py-1 text-[9.5px] font-black border border-current hover:bg-[#101905]/10 uppercase rounded select-none cursor-pointer"
                      >
                        Main Lagi
                      </button>
                      <button
                        onClick={() => {
                          soundClick();
                          setScreen("menu");
                        }}
                        className="flex-1 py-1 text-[9.5px] font-bold border border-current hover:bg-[#101905]/10 uppercase rounded select-none cursor-pointer"
                      >
                        Menu (C)
                      </button>
                    </div>

                  </div>
                )}

                {/* DIFFICULTY LEVEL STATE */}
                {screen === "difficulty" && (
                  <div className={`h-[210px] flex flex-col justify-between p-3 ${currentTheme.text} font-mono leading-none`}>
                    
                    <div>
                      <h4 className="text-xs font-black uppercase border-b border-current pb-1 mb-2">Tingkat Kesulitan</h4>
                      <p className="text-[9px] text-zinc-700 mb-2">Pilih kecepatan gerakan ular klasik Anda:</p>
                    </div>

                    {/* Easy buttons selector with checkboxes */}
                    <div className="space-y-1.5 flex-1 pt-1">
                      {(["BEGINNER", "NORMAL", "EXPERT", "MASTER"] as Difficulty[]).map(dif => {
                        const isSelected = difficulty === dif;
                        return (
                          <div
                            key={dif}
                            onClick={() => {
                              soundClick();
                              setDifficulty(dif);
                            }}
                            className={`p-1 text-xs font-bold uppercase transition-transform cursor-pointer rounded-sm flex items-center justify-between ${
                              isSelected 
                                ? `${currentTheme.pixelSnake === 'bg-[#101905] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#101905] text-[#8b966c]' : currentTheme.pixelSnake === 'bg-[#271400] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#271400] text-[#dca134]' : 'bg-[#0f172a] text-[#a5f3fc]'} font-extrabold scale-[1.01]`
                                : "text-current"
                            }`}
                          >
                            <span>{isSelected ? "🔳 " : "⬜ "} {dif}</span>
                            <span className="text-[8.5px] tracking-tighter">
                              {dif === "BEGINNER" ? "Lambat" : dif === "NORMAL" ? "Standar" : dif === "EXPERT" ? "Cepat" : "Sangat Cepat"}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => {
                        soundClick();
                        setScreen("menu");
                      }}
                      className="mt-2 w-full border border-current py-1 text-[10px] font-black uppercase hover:bg-[#101905]/5 select-none cursor-pointer rounded"
                    >
                      Kembali ke Menu
                    </button>

                  </div>
                )}

                {/* GAME MODE SELECTION */}
                {screen === "mode_select" && (
                  <div className={`h-[210px] flex flex-col justify-between p-3 ${currentTheme.text} font-mono leading-none`}>
                    
                    <div>
                      <h4 className="text-xs font-black uppercase border-b border-current pb-1 mb-2">Aturan Mode Game</h4>
                      <p className="text-[9px] text-zinc-700/90 mb-2">Pilih variasi rute permainan Anda:</p>
                    </div>

                    {/* Mode checkboxes */}
                    <div className="space-y-2 flex-1 pt-2">
                      {[
                        { id: "CLASSIC", title: "Snake Classic", desc: "Dinding solid. Menabrak sisi = Mati." },
                        { id: "SNAKE_II", title: "Snake II", desc: "Wrap-around. Menembus dinding + Speedup." },
                        { id: "ENDLESS", title: "Endless Mode", desc: "Wrap-around. Santai & Kecepatan stabil." }
                      ].map(mode => {
                        const isSelected = gameMode === mode.id;
                        return (
                          <div
                            key={mode.id}
                            onClick={() => {
                              soundClick();
                              setGameMode(mode.id as GameMode);
                            }}
                            className={`p-1.5 transition-transform cursor-pointer rounded-sm ${
                              isSelected 
                                ? `${currentTheme.pixelSnake === 'bg-[#101905] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#101905] text-[#8b966c]' : currentTheme.pixelSnake === 'bg-[#271400] shadow-[0_0.4px_1px_rgba(0,0,0,0.55)]' ? 'bg-[#271400] text-[#dca134]' : 'bg-[#0f172a] text-[#a5f3fc]'} font-extrabold scale-[1.01]`
                                : "text-current bg-[#101905]/5"
                            }`}
                          >
                            <div className="text-[11px] font-black uppercase tracking-tight">{isSelected ? "🔳 " : "⬜ "} {mode.title}</div>
                            <div className="text-[8px] text-slate-800/80 font-bold tracking-tight mt-0.5 pl-4">{mode.desc}</div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => {
                        soundClick();
                        setScreen("menu");
                      }}
                      className="mt-2 w-full border border-current py-1 text-[10px] font-black uppercase hover:bg-[#101905]/5 select-none cursor-pointer rounded"
                    >
                      Kembali ke Menu
                    </button>

                  </div>
                )}

                {/* STATISTICS STATE */}
                {screen === "stats" && (
                  <div className={`h-[210px] flex flex-col justify-between p-3 ${currentTheme.text} font-mono leading-none`}>
                    
                    <div>
                      <h4 className="text-xs font-black uppercase border-b border-current pb-1 mb-2">Memori Statistik</h4>
                    </div>

                    <div className="space-y-1.5 text-[10.5px] font-bold flex-1 pt-1.5">
                      <div className="flex justify-between border-b border-current/10 py-1">
                        <span>Skor Tertinggi:</span>
                        <strong className="text-xs font-black">{highScore} Pts</strong>
                      </div>
                      <div className="flex justify-between border-b border-current/10 py-1">
                        <span>Total Game Utama:</span>
                        <strong>{gamesPlayed} Kali</strong>
                      </div>
                      <div className="flex justify-between border-b border-current/10 py-1">
                        <span>Rata-Rata Skor:</span>
                        <strong>{gamesPlayed > 0 ? Math.round(totalScore / gamesPlayed) : 0} Pts</strong>
                      </div>
                      <div className="flex justify-between border-b border-current/10 py-1">
                        <span>Panjang Ular Terpanjang:</span>
                        <strong>{maxSnakeLength} Blok</strong>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        soundClick();
                        setScreen("menu");
                      }}
                      className="mt-2 w-full border border-current py-1 text-[10px] font-black uppercase hover:bg-[#101905]/5 select-none cursor-pointer rounded"
                    >
                      Kembali ke Menu
                    </button>

                  </div>
                )}

                {/* ABOUT CLASSIC TRIBUTE STATE */}
                {screen === "about" && (
                  <div className={`h-[210px] flex flex-col justify-between p-3 ${currentTheme.text} font-mono leading-none relative`}>
                    
                    <div>
                      <h4 className="text-xs font-black uppercase border-b border-current pb-1 mb-1.5">Tentang Game</h4>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-1 text-[9px] font-bold leading-normal space-y-1.5 text-zinc-900/90 text-justify">
                      <p>
                        <strong>Snake II Nokia</strong> adalah game legendaris yang dirilis oleh pabrikan HP Nokia pada tahun 2000-an untuk seri ponsel layar monokrom 3310, 1100, dan sejenisnya.
                      </p>
                      <p>
                        Versi ini dioptimalkan penuh meniru getaran, kecepatan, kontrol, dan bunyi chiptune 8-bit asli yang melahirkan jutaan penggemar di masanya.
                      </p>
                      <p className="text-slate-700">
                        Diproduksi kembali dengan penuh cinta dan rasa menghormati oleh game developer retro sebagai replika edukasi murni. Enjoy!
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        soundClick();
                        setScreen("menu");
                      }}
                      className="mt-2 w-full border border-current py-1 text-[10px] font-black uppercase hover:bg-[#101905]/5 select-none cursor-pointer rounded"
                    >
                      Kembali ke Menu
                    </button>

                  </div>
                )}

              </div>

            </div>

            {/* Classic visual Bezel lines bottom details */}
            <div className="w-full flex justify-between px-6 mt-1.2 font-mono text-[9px] text-[#94a3b8]/70 select-none uppercase font-extrabold">
              <span>◀ AKTIF</span>
              <span>BATAL ▶</span>
            </div>

            {/* Solid Silver Metal Directional Arrow Key in Center Under Screen (3310 signature) */}
            <div className="w-full flex justify-center mt-3 select-none">
              <div className="relative w-28 h-18 bg-gradient-to-b from-slate-350 to-slate-450 border border-slate-500 rounded-full shadow-lg flex justify-around items-center p-2">
                {/* Left/Right arrow on horizontal lines of metal bar */}
                <button
                  onClick={() => registerKeyPressCommand("LEFT")}
                  disabled={screen !== "playing" || isPaused}
                  className="w-8 h-8 rounded-full bg-slate-300 hover:bg-slate-250 active:scale-95 border-b-2 border-slate-450 text-[#1e293b] font-bold text-xs flex items-center justify-center cursor-pointer select-none disabled:opacity-40"
                  title="Kiri"
                >
                  ◀
                </button>
                
                {/* Center menu trigger button (Pause / Option) */}
                <button
                  onClick={() => {
                    if (screen === "playing") {
                      soundPause();
                      setIsPaused(p => !p);
                    } else if (screen === "menu") {
                      handleMenuExecuteAction(MENU_ITEMS[menuIndex].cmd);
                    } else if (["stats", "difficulty", "mode_select", "about", "game_over"].includes(screen)) {
                      soundClick();
                      setScreen("menu");
                    } else if (screen === "power_off") {
                      powerOnMobileDevice();
                    }
                  }}
                  className="w-10 h-10 rounded-full bg-slate-400 hover:bg-slate-350 active:scale-95 border-b-2 border-slate-550 text-[#1e293b] font-extrabold text-[9px] flex flex-col items-center justify-center cursor-pointer select-none shadow"
                  title="OK / Pause"
                >
                  <span className="leading-none select-none text-[8px] font-black uppercase">MENU</span>
                  <span className="leading-none text-[6.5px] text-[#334155]/80 font-bold uppercase mt-1">OK</span>
                </button>

                <button
                  onClick={() => registerKeyPressCommand("RIGHT")}
                  disabled={screen !== "playing" || isPaused}
                  className="w-8 h-8 rounded-full bg-slate-300 hover:bg-slate-250 active:scale-95 border-b-2 border-slate-450 text-[#1e293b] font-bold text-xs flex items-center justify-center cursor-pointer select-none disabled:opacity-40"
                  title="Kanan"
                >
                  ▶
                </button>
              </div>
            </div>

            {/* 3310 Keypad Matrix Grid Section */}
            <div className="w-full grid grid-cols-3 gap-x-2.5 gap-y-2 mt-4 px-1.5 items-center justify-center text-center">
              
              {/* Virtual keypad keys mappings */}
              {[
                { num: "1", alpha: "✏️", cmd: () => soundClick() },
                { num: "2", alpha: "▲ ATAS", cmd: () => {
                  if (screen === "menu") {
                    soundMoveMenu();
                    setMenuIndex(prev => (prev === 0 ? MENU_ITEMS.length - 1 : prev - 1));
                  } else if (screen === "playing") {
                    registerKeyPressCommand("UP");
                  } else {
                    soundClick();
                  }
                }},
                { num: "3", alpha: "DEF", cmd: () => soundClick() },
                
                { num: "4", alpha: "◀ KIRI", cmd: () => {
                  if (screen === "playing") registerKeyPressCommand("LEFT");
                  else soundClick();
                }},
                { num: "5", alpha: "⏸️ JEDA/OK", cmd: () => {
                  if (screen === "playing") {
                    soundPause();
                    setIsPaused(p => !p);
                  } else if (screen === "menu") {
                    handleMenuExecuteAction(MENU_ITEMS[menuIndex].cmd);
                  } else if (["stats", "difficulty", "mode_select", "about", "game_over"].includes(screen)) {
                    soundClick();
                    setScreen("menu");
                  } else {
                    soundClick();
                  }
                }},
                { num: "6", alpha: "KANAN ▶", cmd: () => {
                  if (screen === "playing") registerKeyPressCommand("RIGHT");
                  else soundClick();
                }},
                
                { num: "7", alpha: "PQRS", cmd: () => soundClick() },
                { num: "8", alpha: "▼ BAWAH", cmd: () => {
                  if (screen === "menu") {
                    soundMoveMenu();
                    setMenuIndex(prev => (prev === MENU_ITEMS.length - 1 ? 0 : prev + 1));
                  } else if (screen === "playing") {
                    registerKeyPressCommand("DOWN");
                  } else {
                    soundClick();
                  }
                }},
                { num: "9", alpha: "WXYZ", cmd: () => soundClick() },
                
                { num: "*", alpha: "⚡", cmd: () => {
                  soundClick();
                  // Cycle LCD Themes
                  setLcdTheme(prev => prev === "green" ? "amber" : prev === "amber" ? "blue" : "green");
                }},
                { num: "0", alpha: "SPASI / OK", cmd: () => {
                  if (screen === "menu") handleMenuExecuteAction(MENU_ITEMS[menuIndex].cmd);
                  else if (screen === "playing") registerKeyPressCommand("DOWN");
                  else if (screen === "power_off") powerOnMobileDevice();
                  else soundClick();
                }},
                { num: "#", alpha: "🔊 BEEP", cmd: () => {
                  soundClick();
                  setSoundEnabled(s => !s);
                }}
              ].map((keyItem) => (
                <button
                  key={keyItem.num}
                  onClick={keyItem.cmd}
                  className="flex flex-col items-center justify-center p-1.5 py-2.5 bg-gradient-to-b from-[#475569] to-[#334155] text-white hover:from-[#51637c] hover:to-[#3e4f68] rounded-[18px] border-t border-[#64748b] border-x border-[#3e4f68] shadow-md hover:shadow-xl cursor-pointer select-none active:scale-95 active:shadow-inner transition-all duration-100"
                >
                  <strong className="text-sm font-black leading-none block text-slate-100">{keyItem.num}</strong>
                  <span className="text-[7px] text-indigo-300 font-extrabold uppercase leading-none mt-1 select-none tracking-tighter block truncate max-w-[50px]">
                    {keyItem.alpha}
                  </span>
                </button>
              ))}

            </div>

            {/* Model watermark footer on casing */}
            <span className="text-[9px] font-black text-slate-500 mt-5 shadow-xs uppercase tracking-widest leading-none select-none">
              Nokia 3310 Classic
            </span>

          </div>
        </div>

      </div>

    </div>
  );
}
