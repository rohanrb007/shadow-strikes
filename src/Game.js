import Player from './entities/Player.js';
import LevelManager from './LevelManager.js';
import ParticleSystem from './entities/ParticleSystem.js';

export default class Game {
  constructor(canvas, ctx, input) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.input = input;

    this.state = 'MENU'; // MENU, PLAYING, LEVEL_COMPLETE, GAME_OVER
    this.onStateChange = null;
    this.onHUDUpdate = null;

    this.currentLevelIndex = 1;
    this.levelManager = new LevelManager(this);
    
    this.player = new Player(this);
    this.enemies = [];
    this.bullets = [];
    this.particles = new ParticleSystem();

    // Stats for UI
    this.stats = {
      score: 0,
      combo: 1,
      maxCombo: 1,
      comboTimer: 0,
      timeElapsed: 0,
      formattedTime: '00:00'
    };

    // Initialize UI
    setTimeout(() => {
      if(this.onStateChange) this.onStateChange(this.state);
    }, 100);
  }

  startLevel(levelIndex) {
    this.currentLevelIndex = levelIndex;
    this.levelManager.loadLevel(levelIndex);
    
    this.player.reset();
    this.enemies = this.levelManager.spawnEnemies();
    this.bullets = [];
    this.particles.clear();

    this.stats.score = 0;
    this.stats.combo = 1;
    this.stats.maxCombo = 1;
    this.stats.comboTimer = 0;
    this.stats.timeElapsed = 0;
    this.stats.formattedTime = '00:00';

    this.changeState('PLAYING');
  }

  nextLevel() {
    if (this.currentLevelIndex < 6) {
      this.startLevel(this.currentLevelIndex + 1);
    } else {
      // Game Beaten
      this.changeState('MENU');
    }
  }

  changeState(newState) {
    this.state = newState;
    if (this.onStateChange) this.onStateChange(this.state);
  }

  addCombo() {
    this.stats.combo++;
    if (this.stats.combo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.combo;
    }
    this.stats.comboTimer = 3.0; // 3 seconds to keep combo
  }

  addScore(points) {
    this.stats.score += points * this.stats.combo;
  }

  update(dt) {
    if (this.state !== 'PLAYING') return;

    this.stats.timeElapsed += dt;
    const minutes = Math.floor(this.stats.timeElapsed / 60).toString().padStart(2, '0');
    const seconds = Math.floor(this.stats.timeElapsed % 60).toString().padStart(2, '0');
    this.stats.formattedTime = `${minutes}:${seconds}`;

    // Combo decay
    if (this.stats.combo > 1) {
      this.stats.comboTimer -= dt;
      if (this.stats.comboTimer <= 0) {
        this.stats.combo = 1;
      }
    }

    this.levelManager.update(dt);
    this.player.update(dt);
    
    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(dt);
      if (b.isDead) {
        this.bullets.splice(i, 1);
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt);
      if (e.isDead) {
        this.enemies.splice(i, 1);
      }
    }

    this.particles.update(dt);

    // Check level complete
    if (this.enemies.length === 0 && this.state === 'PLAYING') {
      this.changeState('LEVEL_COMPLETE');
    }

    // Check game over
    if (this.player.health <= 0 && this.state === 'PLAYING') {
      this.changeState('GAME_OVER');
    }

    if (this.onHUDUpdate) {
      this.onHUDUpdate({
        health: this.player.health,
        ammo: this.player.ammo,
        combo: this.stats.combo,
        score: this.stats.score,
        levelName: this.levelManager.currentLevelData.name,
        time: this.stats.formattedTime,
        isStealth: this.player.isStealth
      });
    }
  }

  draw() {
    // Clear
    this.ctx.fillStyle = '#050505';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.state === 'MENU') {
      // Draw some cool background effect for menu
      this.drawCinematicBackground();
      return;
    }

    this.ctx.save();
    
    // Camera follow player
    const camX = this.canvas.width / 2 - this.player.x;
    const camY = this.canvas.height / 2 - this.player.y;
    // Simple clamping could be added here
    
    this.ctx.translate(camX, camY);

    this.levelManager.drawBackground(this.ctx, camX, camY);
    this.levelManager.draw(this.ctx);
    
    this.particles.draw(this.ctx);
    
    this.bullets.forEach(b => b.draw(this.ctx));
    this.enemies.forEach(e => e.draw(this.ctx));
    this.player.draw(this.ctx);

    this.levelManager.drawForeground(this.ctx, camX, camY); // For dynamic lighting/night overlay

    this.ctx.restore();
  }

  drawCinematicBackground() {
    const time = performance.now() / 1000;
    this.ctx.fillStyle = 'rgba(0, 240, 255, 0.05)';
    for(let i=0; i<100; i++) {
      const x = (Math.sin(time + i) * 0.5 + 0.5) * this.canvas.width;
      const y = (Math.cos(time * 0.5 + i * 2) * 0.5 + 0.5) * this.canvas.height;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}
