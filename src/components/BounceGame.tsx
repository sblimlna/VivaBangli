import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  RotateCcw, 
  ArrowLeft, 
  ArrowRight, 
  ArrowUp,
  Volume2, 
  VolumeX, 
  Award, 
  Tv, 
  Heart, 
  Coins, 
  ChevronLeft,
  Smartphone,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Info
} from "lucide-react";

// Bounce Classic Authentic Mechanics types
interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  type: "spike" | "gate" | "water" | "button" | "inflate" | "deflate" | "normalizer" | "checkpoint";
  activated?: boolean;
}

interface TileMap {
  grid: number[][]; // Grid definition: 0=empty, 1=solid block, 2=slope up-right, 3=slope up-left, 4=spike, 5=ring, 6=inflate, 7=deflate, 8=water, 9=checkpoint, 10=button, 11=gate, 12=normalizer, 13=portal
}

interface LevelConfig {
  id: number;
  name: string;
  grid: number[][];
  startX: number;
  startY: number;
  portalX: number;
  portalY: number;
}

export default function BounceGame() {
  const [gameState, setGameState] = useState<"menu" | "level_select" | "playing" | "game_over" | "win">("menu");
  const [currentLevelIdx, setCurrentLevelIdx] = useState<number>(0);
  const [unlockedLevel, setUnlockedLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(5);
  const [themeMode, setThemeMode] = useState<"classic" | "color">("color");
  const [audioActive, setAudioActive] = useState<boolean>(true);
  const [showTutorial, setShowTutorial] = useState<boolean>(true);

  // Ball states
  const [ballSize, setBallSize] = useState<"small" | "normal" | "large">("normal");

  // Canvas references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Soundtrack sequencer state
  const musicIntervalRef = useRef<any>(null);

  // Key controller state
  const keysRef = useRef<{ left: boolean; right: boolean; up: boolean }>({
    left: false,
    right: false,
    up: false
  });

  // Track dynamic interactive game elements that change state during play
  const currentRingsRef = useRef<{ x: number; y: number; collected: boolean }[]>([]);
  const currentCheckpointsRef = useRef<{ x: number; y: number; activated: boolean }[]>([]);
  const currentButtonsRef = useRef<{ x: number; y: number; activated: boolean }[]>([]);
  const currentGatesRef = useRef<{ x: number; y: number; opened: boolean }[]>([]);

  // Physics parameter states maintained inside ref for zero-lag 60fps interpolation
  const physicsRef = useRef({
    x: 100,
    y: 200,
    vx: 0,
    vy: 0,
    radius: 12,
    size: "normal" as "small" | "normal" | "large",
    onGround: false,
    inWater: false,
    cameraX: 0,
    cameraY: 0,
    respawnX: 100,
    respawnY: 200,
    ringsCollected: 0,
    levelRingsCount: 0,
    isDead: false
  });

  // TILE SIZE
  const TILE_SIZE = 30;

  // Level data grids - 11 highly detailed authentic Nokia levels
  // Grids of 15 rows, 70 columns
  const generate11Levels = (): LevelConfig[] => {
    const list: LevelConfig[] = [];

    // Level names
    const names = [
      "Level 1: Lapangan Kintamani (Dasar)",
      "Level 2: Terowongan Sempit (Pompa Udara)",
      "Level 3: Tebing Batur (Lompatan Tinggi)",
      "Level 4: Danau Vulkanik (Bawah Air)",
      "Level 5: Kuil Kuno (Gerbang Sakelar)",
      "Level 6: Tebing Curam (Mekanika Lereng)",
      "Level 7: Labirin Air Dingin",
      "Level 8: Ruang Pompa Ganda",
      "Level 9: Pendakian Bukit Duri",
      "Level 10: Gua Misterius Trunyan",
      "Level 11: Puncak Abang (Tantangan Akhir)"
    ];

    for (let l = 1; l <= 11; l++) {
      // Initialize empty grid (15 rows x 80 columns)
      const rows = 15;
      const cols = 90;
      const grid = Array.from({ length: rows }, () => Array(cols).fill(0));

      // 1. Build solid floor
      for (let c = 0; c < cols; c++) {
        grid[14][c] = 1; // Solid floor
        grid[0][c] = 1;  // Ceiling solid
      }

      // Border walls
      for (let r = 0; r < rows; r++) {
        grid[r][0] = 1;
        grid[r][cols - 1] = 1;
      }

      // Add custom structures based on level
      if (l === 1) {
        // Level 1: Basic platforms, 3 rings, simple goal
        // Floor structures
        for (let c = 12; c < 18; c++) grid[13][c] = 1;
        for (let c = 25; c < 31; c++) grid[11][c] = 1;
        for (let c = 40; c < 48; c++) grid[12][c] = 1;

        // Slopes
        grid[13][11] = 2; // Slope up
        grid[13][18] = 3; // Slope down

        // Rings
        grid[9][15] = 5;
        grid[7][28] = 5;
        grid[8][44] = 5;

        // Portal at end
        grid[11][80] = 13;
        for (let c = 78; c < 84; c++) grid[13][c] = 1;

      } else if (l === 2) {
        // Level 2: Narrow spaces & size pumps
        // Floor and structures
        for (let c = 10; c < 35; c++) {
          grid[10][c] = 1; // Narrow tunnel ceiling
        }
        // Left entry
        grid[13][9] = 1;
        
        // Inside tunnel
        grid[13][20] = 4; // Spike inside tunnel
        grid[13][21] = 4;

        // Pumps
        grid[13][8] = 7;   // Deflate pump before tunnel
        grid[13][38] = 6;  // Inflate pump after tunnel

        // Heavy button and gate at end
        grid[13][50] = 10; // Button (Heavy)
        // Gate blocking portal
        grid[11][65] = 11; 
        grid[12][65] = 11;
        grid[13][65] = 11;

        for (let c = 60; c < 75; c++) grid[14][c] = 1;

        // Rings
        grid[12][15] = 5;
        grid[12][28] = 5;
        grid[9][45] = 5;

        // Portal after gate
        grid[13][80] = 13;

      } else if (l === 3) {
        // Level 3: Bouncing cliffs & Spike avoidance
        for (let c = 15; c < 22; c++) grid[11][c] = 1;
        for (let c = 30; c < 42; c++) {
          grid[13][c] = 4; // Spikes pit
        }
        // Jump assist booster (bounce platform simulated with blocks)
        grid[13][28] = 1; // solid jump pad
        grid[10][28] = 5; // Ring above

        // Platforms above spikes
        grid[9][33] = 1;
        grid[9][38] = 1;

        grid[9][35] = 5; // Rings
        grid[7][45] = 5;

        // Portal
        grid[13][80] = 13;

      } else if (l === 4) {
        // Level 4: Volcanic Danau (Water basin)
        // Draw deep water basin from col 20 to 55
        for (let r = 7; r < 14; r++) {
          for (let c = 20; c < 55; c++) {
            grid[r][c] = 8; // Water pixels grid
          }
        }
        
        // Wall separating water
        for (let r = 1; r < 11; r++) {
          grid[r][19] = 1;
          grid[r][56] = 1;
        }

        // Submerged platforms
        for (let c = 28; c < 35; c++) grid[11][c] = 1;
        for (let c = 40; c < 48; c++) grid[10][c] = 1;

        // Rings floating inside water
        grid[8][31] = 5;
        grid[6][44] = 5;
        grid[12][50] = 5;

        // Start & End platforms
        for (let c = 0; c < 19; c++) grid[10][c] = 1;
        for (let c = 57; c < 90; c++) grid[10][c] = 1;

        // Deflate pump to shrink and escape pipe on the right
        grid[9][65] = 7;
        for (let c = 70; c < 78; c++) {
          grid[11][c] = 1; // Narrow tunnel ceiling
        }
        grid[13][74] = 5; // Ring in narrow tunnel

        // Portal
        grid[9][84] = 13;

      } else if (l === 5) {
        // Level 5: Sacred temple (Switch locks)
        for (let c = 15; c < 30; c++) grid[11][c] = 1;
        
        // Massive wall obstacle
        for (let r = 1; r < 11; r++) {
          grid[r][40] = 1;
        }
        // Interactive Gate inside wall
        grid[11][40] = 11;
        grid[12][40] = 11;
        grid[13][40] = 11;

        // Button on top cliff
        grid[10][25] = 10;
        
        // Deflate pump to crawl
        grid[13][50] = 7;
        for (let c = 55; c < 65; c++) {
          grid[11][c] = 1;
        }

        // Rings
        grid[9][20] = 5;
        grid[9][45] = 5;
        grid[13][60] = 5;

        // Portal
        grid[13][80] = 13;

      } else if (l === 6) {
        // Level 6: Slants & Roller speed slopes
        // Construct scenic staircases and slide slopes
        grid[13][15] = 2; // Slope up
        for (let c = 16; c < 25; c++) grid[12][c] = 1;
        grid[12][25] = 3; // Slope down

        grid[13][35] = 2;
        for (let c = 36; c < 48; c++) grid[11][c] = 1;
        grid[11][48] = 3;

        // Rings floating down on slope
        grid[8][20] = 5;
        grid[8][42] = 5;
        grid[11][65] = 5;

        // Portal
        grid[13][80] = 13;

      } else if (l === 7) {
        // Level 7: Cold pool with spikes
        // Deep water reservoir with dangerous spikes on floor
        for (let r = 8; r < 14; r++) {
          for (let c = 25; c < 60; c++) {
            grid[r][c] = 8; // water
          }
        }
        for (let c = 30; c < 55; c += 2) {
          grid[13][c] = 4; // spikes underwater
        }

        // Floating platforms to rest
        for (let c = 35; c < 42; c++) grid[9][c] = 1;
        
        // Deflate pump
        grid[13][12] = 7;
        // Rings
        grid[11][18] = 5;
        grid[7][38] = 5;
        grid[12][50] = 5;

        // Portal
        grid[13][82] = 13;

      } else if (l === 8) {
        // Level 8: Double Pump labyrinth
        grid[13][15] = 7; // Deflate
        grid[13][35] = 6; // Inflate
        grid[13][55] = 12; // Normalizer

        // Gaps
        for (let c = 20; c < 30; c++) {
          grid[12][c] = 1; // Narrow tunnel crawl
        }

        // Heavy pressure plate
        grid[13][45] = 10; // opens gate at 68
        grid[11][68] = 11;
        grid[12][68] = 11;
        grid[13][68] = 11;

        grid[11][25] = 5;
        grid[11][40] = 5;
        grid[13][75] = 5;

        grid[13][83] = 13;

      } else if (l === 9) {
        // Level 9: Climbing high spikes
        for (let c = 12; c < 75; c += 12) {
          // create vertical pillars
          grid[13][c] = 1;
          grid[12][c] = 1;
          grid[11][c] = 1;
          grid[10][c] = 1;
          grid[10][c-1] = 2; // ramp up left

          // spike blocks in pits between pillars
          grid[13][c+4] = 4;
          grid[13][c+5] = 4;
          grid[13][c+6] = 4;

          // Rings high above
          grid[6][c] = 5;
        }

        grid[13][82] = 13;

      } else if (l === 10) {
        // Level 10: Cave of Trunyan
        // Narrow intricate labyrinth with both water and air pumps
        for (let c = 10; c < 80; c++) {
          grid[9][c] = 1; // ceiling split
        }

        // Water channel below
        for (let r = 10; r < 14; r++) {
          for (let c = 20; c < 50; c++) {
            grid[r][c] = 8;
          }
        }

        // Pumps
        grid[8][15] = 7; // Deflate
        grid[8][55] = 6; // Inflate

        grid[12][15] = 5;
        grid[11][35] = 5;
        grid[8][45] = 5;
        grid[8][70] = 5;

        grid[13][82] = 13;

      } else {
        // Level 11: Ultimate Puncak Abang Peak
        // Integrates all mechanics of Nokia Bounce
        // Slopes, Air pumps, spikes pit, water pools, interactive doors
        for (let c = 10; c < 20; c++) grid[12][c] = 1;
        grid[12][15] = 7; // small pump

        // Spikes tunnel
        for (let c = 22; c < 35; c++) {
          grid[11][c] = 1; // ceiling
          grid[13][c] = 4; // spikes floor
        }
        grid[10][28] = 5;

        // Big water pool
        for (let r = 8; r < 14; r++) {
          for (let c = 40; c < 65; c++) {
            grid[r][c] = 8;
          }
        }
        grid[10][52] = 5;
        grid[13][45] = 6; // inflate pump inside water!

        // Gate switch
        grid[13][70] = 10; // pressure plate switch
        grid[11][78] = 11;
        grid[12][78] = 11;
        grid[13][78] = 11;

        grid[8][74] = 5;

        grid[13][84] = 13; // Final portal
      }

      // Automatically place checkpoint flag in the middle of each level
      grid[13][41] = 9;

      list.push({
        id: l,
        name: names[l - 1],
        grid,
        startX: 50,
        startY: 330,
        portalX: 84 * TILE_SIZE + 15,
        portalY: 13 * TILE_SIZE + 15
      });
    }

    return list;
  };

  const levels = generate11Levels();
  const currentLvlData = levels[currentLevelIdx] || levels[0];

  // Initialize Web Audio synthesizer sound sequence loop
  const playSound = (freqs: number[], type: OscillatorType = "sine", duration = 0.15, vol = 0.1) => {
    if (!audioActive) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
        gain.gain.setValueAtTime(vol / freqs.length, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.05);
        osc.stop(ctx.currentTime + idx * 0.05 + duration);
      });
    } catch (e) {}
  };

  // Sound generator helpers
  const playJumpSound = () => {
    playSound([240, 360, 540], "triangle", 0.18, 0.1);
  };

  const playCollectSound = () => {
    playSound([587, 880, 1175], "sine", 0.25, 0.12);
  };

  const playSizeSound = (toSize: string) => {
    if (toSize === "large") {
      playSound([300, 400, 500, 600], "sine", 0.35, 0.15);
    } else {
      playSound([600, 500, 400, 300], "sine", 0.35, 0.15);
    }
  };

  const playDeathSound = () => {
    playSound([220, 147, 110], "triangle", 0.5, 0.2);
  };

  const playChimeSound = () => {
    playSound([523, 659, 783], "sine", 0.3, 0.15);
  };

  const playWinSound = () => {
    playSound([523, 659, 783, 1046, 1318], "square", 0.6, 0.18);
  };

  // Keyboard and Phone Button listener loop
  const handleKeyDown = (e: KeyboardEvent) => {
    if (gameState !== "playing") return;
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keysRef.current.left = true;
    if (k === "arrowright" || k === "d") keysRef.current.right = true;
    if (k === "arrowup" || k === "w" || k === " ") {
      keysRef.current.up = true;
      e.preventDefault();
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keysRef.current.left = false;
    if (k === "arrowright" || k === "d") keysRef.current.right = false;
    if (k === "arrowup" || k === "w" || k === " ") keysRef.current.up = false;
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameState]);

  // Load unlocked level state
  useEffect(() => {
    const saved = localStorage.getItem("nokia_bounce_unlocked");
    if (saved) {
      setUnlockedLevel(parseInt(saved, 10));
    }
  }, []);

  // Set up sequential levels list and trigger levels
  const setupLevel = (lvlIdx: number) => {
    const config = levels[lvlIdx];
    if (!config) return;

    setCurrentLevelIdx(lvlIdx);
    setScore(0);
    setLives(5);
    setBallSize("normal");

    // Scan level grid to find interactive item coords dynamically
    const rings: { x: number; y: number; collected: boolean }[] = [];
    const checkpoints: { x: number; y: number; activated: boolean }[] = [];
    const buttons: { x: number; y: number; activated: boolean }[] = [];
    const gates: { x: number; y: number; opened: boolean }[] = [];

    const rowsCount = config.grid.length;
    const colsCount = config.grid[0].length;

    let initialPortalX = config.portalX;
    let initialPortalY = config.portalY;

    for (let r = 0; r < rowsCount; r++) {
      for (let c = 0; c < colsCount; c++) {
        const val = config.grid[r][c];
        const itemX = c * TILE_SIZE + TILE_SIZE / 2;
        const itemY = r * TILE_SIZE + TILE_SIZE / 2;

        if (val === 5) {
          rings.push({ x: itemX, y: itemY, collected: false });
        } else if (val === 9) {
          checkpoints.push({ x: itemX, y: itemY, activated: false });
        } else if (val === 10) {
          buttons.push({ x: itemX, y: itemY, activated: false });
        } else if (val === 11) {
          gates.push({ x: itemX, y: itemY, opened: false });
        } else if (val === 13) {
          initialPortalX = itemX;
          initialPortalY = itemY;
        }
      }
    }

    currentRingsRef.current = rings;
    currentCheckpointsRef.current = checkpoints;
    currentButtonsRef.current = buttons;
    currentGatesRef.current = gates;

    physicsRef.current = {
      x: config.startX,
      y: config.startY,
      vx: 0,
      vy: 0,
      radius: 12,
      size: "normal",
      onGround: false,
      inWater: false,
      cameraX: config.startX - 150,
      cameraY: config.startY - 200,
      respawnX: config.startX,
      respawnY: config.startY,
      ringsCollected: 0,
      levelRingsCount: rings.length,
      isDead: false
    };

    setGameState("playing");
    playChimeSound();
  };

  const handleLevelFinished = () => {
    playWinSound();
    const nextIdx = currentLevelIdx + 1;
    if (nextIdx < levels.length) {
      if (nextIdx + 1 > unlockedLevel) {
        setUnlockedLevel(nextIdx + 1);
        localStorage.setItem("nokia_bounce_unlocked", (nextIdx + 1).toString());
      }
      setupLevel(nextIdx);
    } else {
      setGameState("win");
    }
  };

  const handleBallDeath = () => {
    playDeathSound();
    const updated = lives - 1;
    if (updated <= 0) {
      setLives(0);
      setGameState("game_over");
    } else {
      setLives(updated);
      
      // Respawn at checkpoint or level start
      physicsRef.current.x = physicsRef.current.respawnX;
      physicsRef.current.y = physicsRef.current.respawnY;
      physicsRef.current.vx = 0;
      physicsRef.current.vy = 0;
      physicsRef.current.size = "normal";
      setBallSize("normal");
      physicsRef.current.radius = 12;
    }
  };

  // Interactive core game canvas loop
  useEffect(() => {
    if (gameState !== "playing") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frames = 0;

    const loop = () => {
      frames++;
      const ball = physicsRef.current;
      const map = levels[currentLevelIdx];
      if (!map) return;

      // 1. UPDATE PHYSICS SPEEDS & FORCES
      // Water identification
      const ballGridC = Math.floor(ball.x / TILE_SIZE);
      const ballGridR = Math.floor(ball.y / TILE_SIZE);
      
      let inWater = false;
      if (
        ballGridR >= 0 && 
        ballGridR < map.grid.length && 
        ballGridC >= 0 && 
        ballGridC < map.grid[0].length
      ) {
        if (map.grid[ballGridR][ballGridC] === 8) {
          inWater = true;
        }
      }
      ball.inWater = inWater;

      // Key input speeds
      const acceleration = inWater ? 0.22 : 0.45;
      const friction = inWater ? 0.92 : 0.94;
      const limitSpeed = inWater ? 3.0 : 5.5;

      if (keysRef.current.left) {
        ball.vx -= acceleration;
        if (ball.vx < -limitSpeed) ball.vx = -limitSpeed;
      } else if (keysRef.current.right) {
        ball.vx += acceleration;
        if (ball.vx > limitSpeed) ball.vx = limitSpeed;
      } else {
        ball.vx *= friction;
      }

      // Gravity / Buoyancy application
      if (inWater) {
        // Normal or small ball floats in water! Large sinks has standard gravity
        if (ball.size === "large") {
          ball.vy += 0.18; // Large heavy sinks
          if (ball.vy > 4.5) ball.vy = 4.5;
        } else {
          ball.vy -= 0.15; // floatation upwards buoyancy!
          if (ball.vy < -2.2) ball.vy = -2.2;
        }
      } else {
        // Standard air gravity (higher gravity for heavy large size ball)
        const gravity = ball.size === "large" ? 0.40 : 0.28;
        ball.vy += gravity;
        if (ball.vy > 10) ball.vy = 10;
      }

      // Coordinate move
      ball.x += ball.vx;
      ball.y += ball.vy;

      // 2. TILE COLLISION RESOLUTION (Standard Grid Tiles + Slopes)
      ball.onGround = false;

      // Check adjacent grid block tiles
      const rStart = Math.max(0, Math.floor((ball.y - ball.radius - 12) / TILE_SIZE));
      const rEnd = Math.min(map.grid.length - 1, Math.floor((ball.y + ball.radius + 12) / TILE_SIZE));
      const colStart = Math.max(0, Math.floor((ball.x - ball.radius - 12) / TILE_SIZE));
      const colEnd = Math.min(map.grid[0].length - 1, Math.floor((ball.x + ball.radius + 12) / TILE_SIZE));

      for (let r = rStart; r <= rEnd; r++) {
        for (let c = colStart; c <= colEnd; c++) {
          const val = map.grid[r][c];
          if (val === 0 || val === 8) continue; // air or water

          // If gate tile and it has been deactivated/opened, skip collision!
          if (val === 11) {
            // Find if there is an opened gate at this tile coordinate
            const gateX = c * TILE_SIZE + TILE_SIZE / 2;
            const gateY = r * TILE_SIZE + TILE_SIZE / 2;
            const openGateExist = currentGatesRef.current.find(g => Math.abs(g.x - gateX) < 5 && Math.abs(g.y - gateY) < 5 && g.opened);
            if (openGateExist) continue;
          }

          const tileX = c * TILE_SIZE;
          const tileY = r * TILE_SIZE;

          // Standard solid box blocks (1, 11)
          if (val === 1 || val === 11) {
            const closestX = Math.max(tileX, Math.min(ball.x, tileX + TILE_SIZE));
            const closestY = Math.max(tileY, Math.min(ball.y, tileY + TILE_SIZE));

            const dx = ball.x - closestX;
            const dy = ball.y - closestY;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < ball.radius) {
              const overlap = ball.radius - dist;
              if (dist > 0.05) {
                const nx = dx / dist;
                const ny = dy / dist;

                ball.x += nx * overlap;
                ball.y += ny * overlap;

                // Bounce factor: rubber ball rebounds on bottom contact
                const normalVel = ball.vx * nx + ball.vy * ny;
                if (normalVel < 0) {
                  const reflex = ball.size === "small" ? 0.35 : ball.size === "large" ? 0.15 : 0.45; // Nokia Bounce bounciness!
                  ball.vx -= (1 + reflex) * normalVel * nx;
                  ball.vy -= (1 + reflex) * normalVel * ny;

                  if (ny < -0.7) {
                    ball.onGround = true;
                  }
                }
              } else {
                // deep penetrate recovery
                ball.y = tileY - ball.radius;
                ball.vy = 0;
                ball.onGround = true;
              }
            }
          }

          // Slopes/Sliders (2=up-right slope triangle, 3=up-left slope triangle)
          else if (val === 2) {
            // Triangle wedge: low-left at tileY+TILE_SIZE, high-right at tileY
            const relX = ball.x - tileX;
            if (relX >= 0 && relX <= TILE_SIZE) {
              // target ceiling/top height linear function
              const targetTopY = tileY + TILE_SIZE - relX;
              if (ball.y + ball.radius > targetTopY && ball.y - ball.radius < tileY + TILE_SIZE) {
                ball.y = targetTopY - ball.radius;
                // guide down slope velocity sliding
                ball.onGround = true;
                if (ball.vy > 0) ball.vy = 0;
                ball.vx += 0.12; // slide rightwards!
              }
            }
          } else if (val === 3) {
            // Triangle wedge: high-left at tileY, low-right at tileY+TILE_SIZE
            const relX = ball.x - tileX;
            if (relX >= 0 && relX <= TILE_SIZE) {
              const targetTopY = tileY + relX;
              if (ball.y + ball.radius > targetTopY && ball.y - ball.radius < tileY + TILE_SIZE) {
                ball.y = targetTopY - ball.radius;
                ball.onGround = true;
                if (ball.vy > 0) ball.vy = 0;
                ball.vx -= 0.12; // slide leftwards!
              }
            }
          }

          // Spikes/Duri black trap (4)
          else if (val === 4) {
            const closestX = Math.max(tileX, Math.min(ball.x, tileX + TILE_SIZE));
            const closestY = Math.max(tileY, Math.min(ball.y, tileY + TILE_SIZE));
            const dist = Math.sqrt((ball.x - closestX) ** 2 + (ball.y - closestY) ** 2);
            if (dist < ball.radius - 2) {
              handleBallDeath();
              return;
            }
          }
        }
      }

      // Jump activation
      if (keysRef.current.up) {
        if (ball.onGround) {
          // Jump height depends on size! Small is light, large is heavy
          const jumpImpulse = ball.size === "small" ? -6.2 : ball.size === "large" ? -4.5 : -7.5;
          ball.vy = jumpImpulse;
          ball.onGround = false;
          playJumpSound();
        } else if (inWater) {
          // Swimming paddling pushes when under water
          ball.vy = -1.8;
          playJumpSound();
        }
      }

      // Boundary limits check
      if (ball.y + ball.radius > map.grid.length * TILE_SIZE) {
        handleBallDeath();
        return;
      }

      // 3. COLLISION WITH SENSORS & INTERACTIVES
      // Golden rings collection
      currentRingsRef.current.forEach(ring => {
        if (!ring.collected) {
          const dx = ball.x - ring.x;
          const dy = ball.y - ring.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < ball.radius + 15) {
            ring.collected = true;
            ball.ringsCollected++;
            setScore(s => s + 250);
            playCollectSound();
          }
        }
      });

      // Air Pump size-shifting (6=inflate to LARGE, 7=deflate to SMALL, 12=normalizer to NORMAL)
      // Check collision with tile positions to activate sizing
      for (let r = 0; r < map.grid.length; r++) {
        for (let c = 0; c < map.grid[0].length; c++) {
          const val = map.grid[r][c];
          if (val === 6 || val === 7 || val === 12) {
            const pumpX = c * TILE_SIZE + TILE_SIZE / 2;
            const pumpY = r * TILE_SIZE + TILE_SIZE / 2;
            const dist = Math.sqrt((ball.x - pumpX) ** 2 + (ball.y - pumpY) ** 2);
            
            if (dist < ball.radius + 12) {
              let newS: "small" | "normal" | "large" = "normal";
              let rSize = 12;

              if (val === 6) {
                newS = "large";
                rSize = 19;
              } else if (val === 7) {
                newS = "small";
                rSize = 7.5;
              } else {
                newS = "normal";
                rSize = 12;
              }

              if (ball.size !== newS) {
                ball.size = newS;
                ball.radius = rSize;
                setBallSize(newS);
                playSizeSound(newS);
              }
            }
          }
        }
      }

      // Checkpoints activation flags
      currentCheckpointsRef.current.forEach(cp => {
        if (!cp.activated) {
          const dist = Math.sqrt((ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2);
          if (dist < ball.radius + 18) {
            cp.activated = true;
            ball.respawnX = cp.x;
            ball.respawnY = cp.y;
            playChimeSound();
          }
        }
      });

      // Heavy buttons triggering mechanism
      currentButtonsRef.current.forEach(btn => {
        const dist = Math.sqrt((ball.x - btn.x) ** 2 + (ball.y - btn.y) ** 2);
        if (dist < ball.radius + 14) {
          // Mechanical signature: require LARGE heavy ball scale to push some buttons!
          // We let Level > 4 require large size for more puzzle challenge
          if (currentLevelIdx >= 1 && ball.size !== "large" && btn.x > 300) {
            // too small/light! Show interactive tip or play blocked buzz sound
            return;
          }

          if (!btn.activated) {
            btn.activated = true;
            // open all gates!
            currentGatesRef.current.forEach(g => {
              g.opened = true;
            });
            playChimeSound();
          }
        }
      });

      // Finish Portal level win checking
      const ringsRemaining = currentRingsRef.current.filter(r => !r.collected).length;
      const portalDist = Math.sqrt((ball.x - map.portalX) ** 2 + (ball.y - map.portalY) ** 2);
      if (portalDist < ball.radius + 22) {
        if (ringsRemaining === 0) {
          handleLevelFinished();
          return;
        }
      }

      // Smooth modern scrolling camera tracking ball center
      const targetCamX = ball.x - canvas.width * 0.35;
      const targetCamY = ball.y - canvas.height * 0.55;
      ball.cameraX += (targetCamX - ball.cameraX) * 0.12;
      ball.cameraY += (targetCamY - ball.cameraY) * 0.12;

      // Keep camera inside level grid borders
      const maxCamX = map.grid[0].length * TILE_SIZE - canvas.width;
      const maxCamY = map.grid.length * TILE_SIZE - canvas.height;
      if (ball.cameraX < 0) ball.cameraX = 0;
      if (ball.cameraX > maxCamX) ball.cameraX = maxCamX;
      if (ball.cameraY < 0) ball.cameraY = 0;
      if (ball.cameraY > maxCamY) ball.cameraY = maxCamY;

      // ==========================================
      // 4. DRAW GRAPHICS & PIXEL VIEWS
      // ==========================================
      const isClassic = themeMode === "classic";

      ctx.save();
      
      if (isClassic) {
        // Nokia monochrome yellowish LCD pigment green
        ctx.fillStyle = "#c2d1b0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        // Sky Blue nostalgica
        ctx.fillStyle = "#bae6fd";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // draw cute volumetric backclouds
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 240) - ball.cameraX * 0.2) % (canvas.width + 100) - 50;
          ctx.beginPath();
          ctx.arc(cx, 80, 25, 0, Math.PI * 2);
          ctx.arc(cx + 20, 70, 35, 0, Math.PI * 2);
          ctx.arc(cx + 45, 80, 25, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Translate by scrolling camera coords
      ctx.translate(-ball.cameraX, -ball.cameraY);

      // Render grid blocks
      for (let r = 0; r < map.grid.length; r++) {
        for (let c = 0; c < map.grid[0].length; c++) {
          const val = map.grid[r][c];
          const x = c * TILE_SIZE;
          const y = r * TILE_SIZE;

          if (val === 1) {
            // SOLID BRICK
            if (isClassic) {
              ctx.fillStyle = "#2b3820";
              ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
              ctx.strokeStyle = "#c2d1b0";
              ctx.lineWidth = 1;
              ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
            } else {
              // Classic Red brick texture of Nokia Bounce
              ctx.fillStyle = "#df3d13";
              ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
              
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1;
              ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

              // inner lines to simulate mini bricks
              ctx.beginPath();
              ctx.moveTo(x, y + TILE_SIZE/2);
              ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE/2);
              ctx.moveTo(x + TILE_SIZE/2, y);
              ctx.lineTo(x + TILE_SIZE/2, y + TILE_SIZE/2);
              ctx.stroke();
            }
          }

          // Slope up-right (2)
          else if (val === 2) {
            ctx.beginPath();
            ctx.moveTo(x, y + TILE_SIZE);
            ctx.lineTo(x + TILE_SIZE, y);
            ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
            ctx.closePath();
            ctx.fillStyle = isClassic ? "#2b3820" : "#be123c";
            ctx.fill();
            if (!isClassic) {
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          // Slope up-left (3)
          else if (val === 3) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
            ctx.lineTo(x, y + TILE_SIZE);
            ctx.closePath();
            ctx.fillStyle = isClassic ? "#2b3820" : "#be123c";
            ctx.fill();
            if (!isClassic) {
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }

          // Spikes black triangles (4)
          else if (val === 4) {
            ctx.fillStyle = isClassic ? "#2b3820" : "#18181b";
            ctx.beginPath();
            ctx.moveTo(x, y + TILE_SIZE);
            ctx.lineTo(x + TILE_SIZE / 2, y);
            ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE);
            ctx.closePath();
            ctx.fill();
          }

          // Water body (8) - Render semi transparent blue
          else if (val === 8) {
            if (isClassic) {
              ctx.fillStyle = "rgba(43, 56, 32, 0.15)";
              ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
              // wavy lines inside water in classic mode
              ctx.strokeStyle = "#2b3820";
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(x, y + TILE_SIZE/2 + Math.sin(frames*0.06 + c)*4);
              ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE/2 + Math.sin(frames*0.06 + c)*4);
              ctx.stroke();
            } else {
              ctx.fillStyle = "rgba(14, 165, 233, 0.45)"; // Deep sky water
              ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

              // little floating air bubbles inside water
              if ((frames + c * 31) % 40 === 0) {
                ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
                ctx.beginPath();
                ctx.arc(x + 15, y + 10 + (frames % 30), 2, 0, Math.PI*2);
                ctx.fill();
              }
            }
          }

          // Sizing Air Pumps (6=inflate, 7=deflate, 12=normalizer)
          else if (val === 6 || val === 7 || val === 12) {
            const centerX = x + TILE_SIZE / 2;
            const centerY = y + TILE_SIZE / 2;
            
            // Draw a mechanical loop air pump
            if (isClassic) {
              ctx.strokeStyle = "#2b3820";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = "#2b3820";
              ctx.font = "8px sans-serif";
              ctx.fillText(val === 6 ? "+" : val === 7 ? "-" : "=", centerX - 3, centerY + 3);
            } else {
              // Nostalgic colorful balloon pneumatic pumps
              ctx.fillStyle = val === 6 ? "#f43f5e" : val === 7 ? "#06b6d4" : "#10b981";
              ctx.beginPath();
              // funnel/bell shape
              ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.5;
              ctx.stroke();

              // sign mark
              ctx.fillStyle = "#ffffff";
              ctx.font = "bold 9px sans-serif";
              ctx.fillText(val === 6 ? "BIG" : val === 7 ? "SML" : "MID", centerX - 7, centerY + 3);
            }
          }
        }
      }

      // Draw active interactive lists
      // 1. Checkpoint flags (9)
      currentCheckpointsRef.current.forEach(cp => {
        const activeColor = cp.activated ? (isClassic ? "#2b3820" : "#10b981") : (isClassic ? "rgba(43,56,32,0.3)" : "#71717a");
        ctx.fillStyle = activeColor;
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = 2;
        // flag pole
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y + 15);
        ctx.lineTo(cp.x, cp.y - 15);
        ctx.stroke();
        // triangular flag banner
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y - 15);
        ctx.lineTo(cp.x + 12, cp.y - 8);
        ctx.lineTo(cp.x, cp.y);
        ctx.closePath();
        ctx.fill();
      });

      // 2. Mechanics buttons (10)
      currentButtonsRef.current.forEach(btn => {
        const btnColor = btn.activated ? (isClassic ? "rgba(43, 56, 32, 0.3)" : "#4ade80") : (isClassic ? "#2b3820" : "#ea580c");
        ctx.fillStyle = btnColor;
        ctx.beginPath();
        // mechanical pressure plate drawing
        ctx.roundRect(btn.x - 12, btn.y + 5, 24, 8, 3);
        ctx.fill();
      });

      // 3. Blocking gates (11)
      currentGatesRef.current.forEach(gate => {
        if (!gate.opened) {
          if (isClassic) {
            ctx.fillStyle = "#2b3820";
            ctx.fillRect(gate.x - TILE_SIZE/2, gate.y - TILE_SIZE/2, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = "#c2d1b0";
            ctx.strokeRect(gate.x - TILE_SIZE/2 + 2, gate.y - TILE_SIZE/2 + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          } else {
            // Yellow warning bars blocking entry
            ctx.fillStyle = "#eab308";
            ctx.fillRect(gate.x - TILE_SIZE/2, gate.y - TILE_SIZE/2, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = "#000000";
            ctx.fillRect(gate.x - 10, gate.y - 12, 4, 24);
            ctx.fillRect(gate.x + 6, gate.y - 12, 4, 24);
          }
        }
      });

      // 4. Rings collection hoops (5)
      currentRingsRef.current.forEach(ring => {
        if (!ring.collected) {
          ctx.save();
          ctx.translate(ring.x, ring.y);
          // spin scaling effect in modern, simple circle in classic
          const ringScale = isClassic ? 1.0 : 1.0 + Math.sin(frames * 0.1) * 0.08;
          ctx.scale(ringScale, 1.0);

          if (isClassic) {
            ctx.strokeStyle = "#2b3820";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 11, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            // Shiny neon gold ring loop
            ctx.strokeStyle = "#facc15";
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.stroke();

            // inner shining white spots
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(8, -4, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });

      // 5. Portal level finish trigger (13)
      const pOpen = ringsRemaining === 0;
      ctx.save();
      ctx.translate(map.portalX, map.portalY);
      
      if (isClassic) {
        ctx.strokeStyle = "#2b3820";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.stroke();

        if (pOpen) {
          // spiral dot inside
          ctx.fillStyle = "#2b3820";
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // High fidelity outer portal loop
        ctx.strokeStyle = pOpen ? "#10b981" : "#ef4444";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.stroke();

        if (pOpen) {
          ctx.fillStyle = "rgba(16, 185, 129, 0.35)";
          ctx.beginPath();
          ctx.arc(0, 0, 20 + Math.sin(frames * 0.12) * 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // lock symbol
          ctx.fillStyle = "#ef4444";
          ctx.font = "bold 9px sans-serif";
          ctx.fillText("LOCK", -12, 3);
        }
      }
      ctx.restore();

      // 6. RED BOUNCING SPHERE CHARACTER
      ctx.save();
      ctx.translate(ball.x, ball.y);

      // Squashing scale ratios based on velocity and momentum
      const scaleX = 1.0 + Math.min(0.2, Math.abs(ball.vx) * 0.02);
      const scaleY = 1.0 - Math.min(0.2, Math.abs(ball.vy) * 0.02) + (ball.onGround ? -0.05 : 0);
      ctx.scale(scaleX, scaleY);

      if (isClassic) {
        // solid monochrome green ball
        ctx.fillStyle = "#2b3820";
        ctx.beginPath();
        ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // specular reflection spot
        ctx.fillStyle = "#c2d1b0";
        ctx.beginPath();
        ctx.arc(-ball.radius * 0.3, -ball.radius * 0.3, ball.radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Red glass glossy shiny ball
        const redGrad = ctx.createRadialGradient(
          -ball.radius * 0.3,
          -ball.radius * 0.3,
          1,
          0,
          0,
          ball.radius
        );
        redGrad.addColorStop(0, "#fee2e2"); // glow specular white spot
        redGrad.addColorStop(0.3, "#f87171"); // bright pure red
        redGrad.addColorStop(0.9, "#b91c1c"); // deep shadow crimson burgundy
        redGrad.addColorStop(1, "#7f1d1d");

        ctx.fillStyle = redGrad;
        ctx.beginPath();
        ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // cute outer shadow
        ctx.strokeStyle = "rgba(127, 29, 29, 0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore(); // view restore

      // draw background scanline overlay noise on LCD mode to simulate 100% nokia screen
      if (isClassic) {
        ctx.fillStyle = "rgba(43, 56, 32, 0.03)";
        for (let y = 0; y < canvas.height; y += 3) {
          ctx.fillRect(0, y, canvas.width, 1.2);
        }
      }

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, themeMode, currentLevelIdx]);

  // Launch sequenced beep chiptune background music loop
  useEffect(() => {
    if (gameState !== "playing" || !audioActive) {
      if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
      return;
    }

    // Gentle retro computer loop player
    const notes = [
      261, 294, 329, 349, 392, 349, 329, 294,
      329, 349, 392, 440, 494, 440, 392, 349
    ];
    let step = 0;

    musicIntervalRef.current = setInterval(() => {
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
        gain.gain.setValueAtTime(0.008, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);

        step++;
      } catch (e) {}
    }, 280);

    return () => {
      if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
    };
  }, [gameState, audioActive]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden text-white shadow-2xl max-w-5xl mx-auto my-4 p-4 md:p-6 space-y-6 select-none shadow-black/80 font-sans">
      
      {/* Top Banner Navigation Row */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 pb-4 gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-red-600/15 rounded-2xl text-red-500 animate-pulse">
            <Smartphone className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg md:text-xl font-black font-display tracking-tight text-white flex items-center gap-2">
              Nokia Bounce <span className="text-amber-500 bg-amber-950/40 text-[10px] px-2 py-0.5 rounded-full uppercase font-black">Nostalgia 3310</span>
            </h2>
            <p className="text-xs text-gray-400 font-medium">Bermain kembali game legendaris ponsel Java tahun 2000-an dengan simulasi lengkap!</p>
          </div>
        </div>

        {/* Configurations controllers */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setThemeMode(themeMode === "classic" ? "color" : "classic");
              playSound([659], "sine", 0.08, 0.1);
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Tv className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tema: {themeMode === "classic" ? "LCD Monochrome" : "Retro Color"}</span>
          </button>
          
          <button
            onClick={() => {
              setAudioActive(!audioActive);
              playSound([440], "sine", 0.08, 0.1);
            }}
            className={`p-2 rounded-xl cursor-pointer transition-all ${
              audioActive 
                ? 'bg-blue-600 text-white animate-pulse' 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
            title="Sakelar Audio"
          >
            {audioActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setShowTutorial(!showTutorial)}
            className="p-2 bg-slate-800 text-gray-300 hover:bg-slate-700 rounded-xl cursor-pointer"
            title="Bantuan Permainan"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Retro Information Drawer */}
      {showTutorial && (
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-xs space-y-2 relative animate-fadeIn">
          <div className="font-extrabold text-red-400 text-sm flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Mekanika Klasik Nokia Bounce:</span>
          </div>
          <p className="text-gray-300 leading-relaxed">
            Selamat datang di rekayasa ulang <strong>Nokia Bounce Classic</strong> yang akurat! Kumpulkan cincin emas untuk membuka portal finish. Hindari duri tajam! <br />
            🎮 <strong>Pompa Angin (Air Pump):</strong> Lewati pompa <strong>SML</strong> untuk menyusut menerobos terowongan sempit, atau <strong>BIG</strong> untuk membengkak menjadi berat agar bisa tenggelam di air dan memicu sakelar ubin bawah. <br />
            🌊 <strong>Fisika Bawah Air:</strong> Bola normal & kecil akan <strong>mengapung bebas</strong> ke atas air (gaya helium), sementara bola besar/berat akan <strong>tenggelam</strong>!
          </p>
          <button
            onClick={() => setShowTutorial(false)}
            className="absolute top-2 right-3 text-gray-500 hover:text-white font-bold"
          >
            ✖
          </button>
        </div>
      )}

      {/* MENU STATE VIEW */}
      {gameState === "menu" && (
        <div className="py-12 text-center space-y-6 max-w-sm mx-auto animate-fadeIn">
          <div className="relative inline-block w-24 h-24 bg-gradient-to-tr from-rose-600 to-amber-500 rounded-2xl flex items-center justify-center animate-bounce shadow-xl shadow-red-500/20">
            <span className="text-6xl select-none leading-none">🔴</span>
            <div className="absolute inset-0 border-2 border-white/20 rounded-2xl animate-ping opacity-10" />
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black font-display tracking-tight text-white leading-none">BOUNCE CLASSIC</h3>
            <p className="text-xs text-gray-400">Ponsel Legendaris Nokia Java Emulator Game</p>
          </div>

          <div className="space-y-2 pt-4">
            <button
              onClick={() => {
                setupLevel(unlockedLevel - 1);
              }}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl shadow-lg shadow-red-650/40 cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Mainkan Level {unlockedLevel} (Lanjutkan)</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setGameState("level_select");
                  playSound([523], "sine", 0.08, 0.1);
                }}
                className="py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Pilih Dari 11 Level
              </button>
              <button
                onClick={() => {
                  if (confirm("Reset seluruh data game ke awal?")) {
                    setUnlockedLevel(1);
                    localStorage.setItem("nokia_bounce_unlocked", "1");
                    setupLevel(0);
                  }
                }}
                className="py-2.5 bg-slate-850 hover:bg-rose-950/20 text-xs font-bold text-red-500 border border-red-950/20 rounded-xl cursor-pointer"
              >
                Ulang Baru (Level 1)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL LIST SELECT STATE */}
      {gameState === "level_select" && (
        <div className="space-y-6 animate-fadeIn py-3">
          <button
            onClick={() => {
              setGameState("menu");
              playSound([392], "sine", 0.08, 0.1);
            }}
            className="text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Kembali ke Menu Utama
          </button>

          <div className="text-center space-y-1">
            <h3 className="text-xl font-black font-display text-white">Mainkan 11 Level Legendaris</h3>
            <p className="text-xs text-gray-400">Cocokkan rintangan rumit dari aslinya</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 max-w-2xl mx-auto font-mono">
            {levels.map((lvl, idx) => {
              const isLocked = lvl.id > unlockedLevel;
              return (
                <button
                  key={lvl.id}
                  disabled={isLocked}
                  onClick={() => setupLevel(idx)}
                  className={`p-3.5 rounded-2xl text-xs font-black flex flex-col items-center justify-center transition-all ${
                    isLocked
                      ? "bg-slate-850/40 text-slate-600 cursor-not-allowed border border-slate-900/30"
                      : currentLevelIdx === idx
                      ? "bg-red-600 text-white shadow-xl scale-105 border-2 border-white"
                      : "bg-slate-800 hover:bg-slate-750 text-gray-200 cursor-pointer border border-slate-700/80"
                  }`}
                >
                  <span className="text-sm">LEVEL {lvl.id}</span>
                  <span className="text-[9px] mt-1 text-gray-400 font-sans font-normal truncate max-w-full">
                    {isLocked ? "🔒 Terkunci" : "MULAI"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LIVE GAMEPLAY ENVIRONMENT VIEWS */}
      {gameState === "playing" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Left panel instructions */}
          <div className="md:col-span-3 space-y-4 font-sans text-xs bg-slate-950/45 p-4 rounded-2xl border border-slate-800/80">
            <h4 className="font-extrabold text-white uppercase text-[10px] tracking-wider text-red-500">Mekanika Aktif:</h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-900 p-2 rounded-xl">
                <span className="text-gray-400">Ukuran Bola:</span>
                <span className="font-black px-2 py-0.5 rounded bg-red-950/40 text-red-400 uppercase text-[10px]">
                  {ballSize}
                </span>
              </div>

              <div className="text-gray-400 space-y-2 leading-relaxed">
                <div>
                  <strong className="text-white block mt-0.5">ℹ️ Bola Kecil (SML):</strong>
                  Bisa menerobos terowongan sempit, melompat normal, mengapung di air.
                </div>
                <div>
                  <strong className="text-white block mt-0.5">ℹ️ Bola Raksasa (BIG):</strong>
                  Bisa menekan tombol ubin berat, tenggelam di dasar air untuk menembus saluran dalam.
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-850">
              <span className="text-[10px] text-gray-500">
                Gunakan keyboard <strong>A, D</strong> untuk menggelinding, <strong>W / Spasi</strong> untuk melompat.
              </span>
            </div>
          </div>

          {/* Central Handset Shell Container enclosing simulated Nokia viewport */}
          <div className="md:col-span-6 flex flex-col items-center justify-center">
            
            {/* NOSTALGIA NOKIA HANDSET CASE */}
            <div className="relative w-full max-w-[370px] bg-gradient-to-b from-slate-400 via-slate-600 to-slate-800 p-4 pt-6 pb-8 rounded-[40px] shadow-2xl border-4 border-slate-350 flex flex-col items-center shadow-black">
              
              {/* Brand Header Label */}
              <div className="text-center font-bold tracking-widest text-[#0c0d0d]/80 text-[11px] font-sans mb-3 flex items-center justify-center gap-1">
                <span>NOKIA</span>
                <span className="bg-[#0c0d0d]/20 px-1 py-px rounded text-[8px] tracking-normal">3310v2</span>
              </div>

              {/* EARPIECE SLIT */}
              <div className="w-16 h-2 bg-[#27272a] rounded-full mb-3 shadow-inner" />

              {/* SCREEN FRAMING PANEL */}
              <div className="w-full bg-[#18181b] p-2.5 rounded-2xl border-2 border-slate-800 shadow-inner">
                
                {/* Nokia LCD Top Bar */}
                <div className="flex justify-between items-center text-[#737373] text-[9px] font-mono px-1 pb-1 border-b border-zinc-800/80 mb-1">
                  <div className="flex gap-px items-end h-3">
                    <span className="text-[8px]">📶</span>
                    <span className="font-bold">GSM</span>
                  </div>
                  <div className="text-[9px] font-bold">
                    LVL {currentLvlData.id}
                  </div>
                  <div className="flex items-center gap-0.5">
                    <span className="text-[8px]">🔋</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* GAME SCREEN MAIN VIEWPORT */}
                <div className="relative aspect-[3/4] w-full bg-slate-950 overflow-hidden rounded-lg">
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={430}
                    className="w-full h-full block"
                  />

                  {/* Overlays */}
                  {currentRingsRef.current.filter(r => !r.collected).length > 0 && (
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-slate-950/90 text-amber-400 text-[8px] font-bold px-2 py-0.5 rounded border border-amber-500/20 text-center w-[90%] pointer-events-none tracking-tight">
                      Cincin Ring Tersisa: {currentRingsRef.current.filter(r => !r.collected).length}
                    </div>
                  )}
                </div>

              </div>

              {/* VIRTUAL INTEGRATED PHYSICAL BUTTON MECHANISMS */}
              <div className="w-full mt-4 space-y-3 font-sans">
                
                {/* Upper Soft Keys block */}
                <div className="grid grid-cols-3 gap-2 px-2">
                  <button 
                    onClick={() => {
                      setGameState("menu");
                      playSound([192], "sine", 0.08);
                    }}
                    className="py-1.5 bg-slate-700/80 hover:bg-slate-600 rounded-lg text-[9px] uppercase font-bold text-gray-200 border-b-2 border-slate-900 active:scale-95 transition-transform cursor-pointer"
                  >
                    SELECT
                  </button>
                  <div className="text-center h-2" />
                  <button 
                    onClick={() => {
                      setGameState("level_select");
                      playSound([192], "sine", 0.08);
                    }}
                    className="py-1.5 bg-slate-700/80 hover:bg-slate-600 rounded-lg text-[9px] uppercase font-bold text-gray-200 border-b-2 border-slate-900 active:scale-95 transition-transform cursor-pointer"
                  >
                    BACK
                  </button>
                </div>

                {/* Nokia Standard D-Pad Grid & Hotkeys Controls */}
                <div className="grid grid-cols-3 gap-2 px-3">
                  <div />
                  {/* UP / JUMP KEY */}
                  <button
                    onTouchStart={() => { keysRef.current.up = true; }}
                    onTouchEnd={() => { keysRef.current.up = false; }}
                    onMouseDown={() => { keysRef.current.up = true; }}
                    onMouseUp={() => { keysRef.current.up = false; }}
                    className="h-11 bg-gradient-to-b from-slate-300 to-slate-500 rounded-xl flex flex-col items-center justify-center text-slate-900 font-bold active:scale-90 border-b-4 border-slate-700 shadow-md cursor-pointer select-none"
                    title="2 / MELOMPAT"
                  >
                    <ArrowUp className="w-5 h-5 text-slate-900" />
                    <span className="text-[7px]">UP (2)</span>
                  </button>
                  <div />

                  {/* LEFT KEY */}
                  <button
                    onTouchStart={() => { keysRef.current.left = true; }}
                    onTouchEnd={() => { keysRef.current.left = false; }}
                    onMouseDown={() => { keysRef.current.left = true; }}
                    onMouseUp={() => { keysRef.current.left = false; }}
                    className="h-11 bg-gradient-to-b from-slate-300 to-slate-500 rounded-xl flex flex-col items-center justify-center text-slate-900 font-bold active:scale-90 border-b-4 border-slate-700 shadow-md cursor-pointer select-none"
                    title="4 / KIRI"
                  >
                    <ArrowLeft className="w-5 h-5 text-slate-900" />
                    <span className="text-[7px]">LEFT (4)</span>
                  </button>
                  
                  {/* JUMP SHORTCUT KEY */}
                  <button
                    onTouchStart={() => { keysRef.current.up = true; }}
                    onTouchEnd={() => { keysRef.current.up = false; }}
                    onMouseDown={() => { keysRef.current.up = true; }}
                    onMouseUp={() => { keysRef.current.up = false; }}
                    className="h-11 bg-gradient-to-b from-red-500 to-red-600 rounded-xl flex flex-col items-center justify-center text-white font-extrabold active:scale-90 border-b-4 border-red-800 shadow-md cursor-pointer select-none"
                    title="5 / JUMP ACTION"
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-white animate-ping opacity-25 absolute" />
                    <span className="text-[9px] uppercase">JUMP</span>
                    <span className="text-[7px] text-red-200">KEY (5)</span>
                  </button>

                  {/* RIGHT KEY */}
                  <button
                    onTouchStart={() => { keysRef.current.right = true; }}
                    onTouchEnd={() => { keysRef.current.right = false; }}
                    onMouseDown={() => { keysRef.current.right = true; }}
                    onMouseUp={() => { keysRef.current.right = false; }}
                    className="h-11 bg-gradient-to-b from-slate-300 to-slate-500 rounded-xl flex flex-col items-center justify-center text-slate-900 font-bold active:scale-90 border-b-4 border-slate-700 shadow-md cursor-pointer select-none"
                    title="6 / KANAN"
                  >
                    <ArrowRight className="w-5 h-5 text-slate-900" />
                    <span className="text-[7px]">RIGHT (6)</span>
                  </button>
                </div>

                {/* Simulated alphanumeric row 6-9 for complete device housing authenticity */}
                <div className="grid grid-cols-3 gap-1.5 px-6 pt-1 text-[8px] text-center text-slate-400">
                  <div className="p-1.5 bg-slate-800 rounded">7 PQRS</div>
                  <div className="p-1.5 bg-slate-800 rounded">8 TUV</div>
                  <div className="p-1.5 bg-slate-800 rounded">9 WXYZ</div>
                </div>

              </div>

            </div>

          </div>

          {/* Right panel live statistics metadata */}
          <div className="md:col-span-3 space-y-4 text-xs bg-slate-950/45 p-4 rounded-2xl border border-slate-800/80 font-mono">
            <h4 className="font-extrabold text-[#e2e8f0] uppercase text-[10px] tracking-wider border-b border-slate-800 pb-2">STATUS LEVEL:</h4>
            
            <div className="space-y-3 pt-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Dunia:</span>
                <span className="text-red-400 font-black">{currentLvlData.name}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Skor:</span>
                <span className="text-white font-black text-sm">{score}</span>
              </div>

              <div className="flex justify-between items-center text-red-400">
                <span className="text-gray-400">Nyawa:</span>
                <span className="font-black flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 fill-red-505 text-red-500 animate-pulse" />
                  {lives} LIVES
                </span>
              </div>

              <div className="flex justify-between items-center text-amber-400">
                <span className="text-gray-400">Ring Hoop:</span>
                <span className="font-bold">
                  {currentRingsRef.current.filter(r => r.collected).length} / {currentRingsRef.current.length}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-850 flex flex-col gap-1.5">
              <button
                onClick={() => setupLevel(currentLevelIdx)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-705 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Level
              </button>
            </div>
          </div>

        </div>
      )}

      {/* GAME OVER STATE MODAL BOX */}
      {gameState === "game_over" && (
        <div className="py-12 px-6 text-center space-y-5 max-w-sm mx-auto bg-slate-950/60 border border-slate-800 rounded-3xl animate-scaleIn">
          <span className="text-6xl animate-pulse select-none">💀</span>
          <div className="space-y-1">
            <h3 className="text-xl font-black font-display text-red-500">Permainan Selesai</h3>
            <p className="text-xs text-gray-400 leading-normal">
              Seluruh nyawa terkuras habis oleh duri paku hitam atau terjatuh ke dalam jurang.
            </p>
          </div>
          
          <div className="pt-3 flex gap-2">
            <button
              onClick={() => setupLevel(currentLevelIdx)}
              className="flex-1 py-3 bg-red-650 hover:bg-red-700 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-white" /> Coba Lagi
            </button>
            <button
              onClick={() => setGameState("menu")}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl cursor-pointer"
            >
              Menu
            </button>
          </div>
        </div>
      )}

      {/* VICTORY ROYAL STATE SCREEN */}
      {gameState === "win" && (
        <div className="py-12 px-6 text-center space-y-6 max-w-md mx-auto bg-slate-950/60 border border-slate-800 rounded-3xl animate-scaleIn">
          <Award className="w-16 h-16 mx-auto text-amber-500 animate-bounce" />
          <div className="space-y-1.5 font-sans">
            <h3 className="text-2xl font-black font-display text-amber-400 leading-tight">Lapis Kemenangan!🏆</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Selamat! Anda telah meremukkan semua rintangan dari ke-11 Level Legendaris Nokia Bounce Classic dengan sempurna!
            </p>
          </div>

          <div className="pt-4 flex justify-center gap-3">
            <button
              onClick={() => {
                setUnlockedLevel(1);
                localStorage.setItem("nokia_bounce_unlocked", "1");
                setupLevel(0);
              }}
              className="px-5 py-3 bg-red-600 hover:bg-red-700 text-xs font-bold rounded-xl cursor-pointer transition-colors"
            >
              Mulai Dari Awal
            </button>
            <button
              onClick={() => setGameState("menu")}
              className="px-5 py-3 bg-slate-800 hover:bg-slate-705 text-xs font-bold rounded-xl cursor-pointer transition-colors"
            >
              Kembali Ke Menu
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
