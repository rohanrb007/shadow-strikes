import Enemy from './entities/Enemy.js';

export default class LevelManager {
  constructor(game) {
    this.game = game;
    this.levels = [
      {
        id: 1,
        name: 'SHADOW JUNGLE AMBUSH',
        theme: 'JUNGLE',
        timeOfDay: 'DUSK', // Night cycle begins
        length: 3000,
        groundLevel: 600,
        enemyCount: 5
      },
      {
        id: 2,
        name: 'ROCKY MOUNTAIN WARFARE',
        theme: 'MOUNTAIN',
        timeOfDay: 'DAY',
        length: 4000,
        groundLevel: 500,
        enemyCount: 8
      },
      {
        id: 3,
        name: 'HIDDEN UNDERGROUND LAB',
        theme: 'LAB',
        timeOfDay: 'INDOOR',
        length: 3500,
        groundLevel: 700,
        enemyCount: 12
      },
      {
        id: 4,
        name: 'RAINSTORM BATTLEFIELD',
        theme: 'WARZONE',
        timeOfDay: 'NIGHT_RAIN',
        length: 4500,
        groundLevel: 600,
        enemyCount: 15
      },
      {
        id: 5,
        name: 'ENEMY FORTRESS INFILTRATION',
        theme: 'FORTRESS',
        timeOfDay: 'NIGHT',
        length: 5000,
        groundLevel: 550,
        enemyCount: 20
      },
      {
        id: 6,
        name: 'FINAL SHADOW KING BOSS FIGHT',
        theme: 'BOSS_ARENA',
        timeOfDay: 'NIGHT_STORM',
        length: 1500,
        groundLevel: 600,
        enemyCount: 1 // The boss
      }
    ];

    this.currentLevelData = null;
    this.platforms = [];
    this.rainDrops = [];
  }

  loadLevel(index) {
    this.currentLevelData = this.levels[index - 1];
    
    // Generate simple platforms
    this.platforms = [];
    this.platforms.push({ x: -1000, y: this.currentLevelData.groundLevel, width: this.currentLevelData.length + 2000, height: 1000 }); // Main ground

    // Add some random platforms
    if (this.currentLevelData.theme !== 'BOSS_ARENA') {
      for (let i = 0; i < 10; i++) {
        this.platforms.push({
          x: 400 + Math.random() * (this.currentLevelData.length - 800),
          y: this.currentLevelData.groundLevel - 150 - Math.random() * 200,
          width: 150 + Math.random() * 200,
          height: 30
        });
      }
    }

    if (this.currentLevelData.timeOfDay.includes('RAIN') || this.currentLevelData.timeOfDay.includes('STORM')) {
      this.initRain();
    }
  }

  initRain() {
    this.rainDrops = [];
    for(let i=0; i<300; i++) {
      this.rainDrops.push({
        x: Math.random() * (this.currentLevelData.length + 2000) - 1000,
        y: Math.random() * 1000 - 500,
        speed: 1000 + Math.random() * 500
      });
    }
  }

  spawnEnemies() {
    const enemies = [];
    const count = this.currentLevelData.enemyCount;
    
    // Simple spawn logic across the level length
    for (let i = 0; i < count; i++) {
      const x = 500 + Math.random() * (this.currentLevelData.length - 800);
      const y = this.currentLevelData.groundLevel - 60; // Enemy height
      enemies.push(new Enemy(this.game, x, y));
    }
    
    // If Boss Level, spawn one big enemy
    if (this.currentLevelData.theme === 'BOSS_ARENA') {
      const boss = new Enemy(this.game, 1000, this.currentLevelData.groundLevel - 150);
      boss.width = 100;
      boss.height = 150;
      boss.health = 1000;
      boss.chaseSpeed = 80;
      boss.state = 'ATTACK';
      enemies.length = 0; // Clear other enemies
      enemies.push(boss);
    }
    
    return enemies;
  }

  update(dt) {
    if (this.currentLevelData.timeOfDay.includes('RAIN') || this.currentLevelData.timeOfDay.includes('STORM')) {
      this.rainDrops.forEach(drop => {
        drop.y += drop.speed * dt;
        drop.x -= (drop.speed * 0.2) * dt; // wind
        if (drop.y > this.currentLevelData.groundLevel + 100) {
          drop.y = -500;
          drop.x = this.game.player.x + (Math.random() * 2000 - 1000);
        }
      });
    }
  }

  drawBackground(ctx, camX, camY) {
    // Parallax background
    ctx.fillStyle = this.getSkyColor();
    ctx.fillRect(-camX, -camY, ctx.canvas.width, ctx.canvas.height); // Fill screen

    // Draw some parallax mountains/trees
    ctx.fillStyle = '#111';
    for(let i=0; i<10; i++) {
      ctx.fillRect(i * 500 - (camX * 0.2) % 500, this.currentLevelData.groundLevel - 300, 300, 400);
    }
  }

  draw(ctx) {
    // Draw platforms
    ctx.fillStyle = this.getGroundColor();
    this.platforms.forEach(p => {
      ctx.fillRect(p.x, p.y, p.width, p.height);
      // Neon edge
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.width, 0); // Top line only
    });
  }

  drawForeground(ctx, camX, camY) {
    // Weather effects
    if (this.currentLevelData.timeOfDay.includes('RAIN') || this.currentLevelData.timeOfDay.includes('STORM')) {
      ctx.strokeStyle = 'rgba(150, 200, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      this.rainDrops.forEach(drop => {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 10, drop.y + 40);
      });
      ctx.stroke();

      if (this.currentLevelData.timeOfDay.includes('STORM') && Math.random() < 0.01) {
        // Lightning flash
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(-camX, -camY, ctx.canvas.width, ctx.canvas.height);
      }
    }

    // Night overlay
    if (this.currentLevelData.timeOfDay === 'NIGHT' || this.currentLevelData.timeOfDay === 'NIGHT_RAIN' || this.currentLevelData.timeOfDay === 'NIGHT_STORM') {
      ctx.fillStyle = 'rgba(0, 5, 20, 0.6)';
      ctx.fillRect(-camX, -camY, ctx.canvas.width, ctx.canvas.height);
    } else if (this.currentLevelData.timeOfDay === 'DUSK') {
      ctx.fillStyle = 'rgba(255, 50, 0, 0.1)';
      ctx.fillRect(-camX, -camY, ctx.canvas.width, ctx.canvas.height);
    }
  }

  getSkyColor() {
    switch(this.currentLevelData.timeOfDay) {
      case 'DAY': return '#4a90e2';
      case 'DUSK': return '#2c1e30';
      case 'NIGHT': return '#050a15';
      case 'NIGHT_RAIN': return '#0a0d14';
      case 'NIGHT_STORM': return '#050508';
      case 'INDOOR': return '#1a1a1a';
      default: return '#000';
    }
  }

  getGroundColor() {
    switch(this.currentLevelData.theme) {
      case 'JUNGLE': return '#0f2611';
      case 'MOUNTAIN': return '#2a2626';
      case 'LAB': return '#222';
      case 'WARZONE': return '#1a1815';
      case 'FORTRESS': return '#15151a';
      case 'BOSS_ARENA': return '#0a0000';
      default: return '#222';
    }
  }
}
