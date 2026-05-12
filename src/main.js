import Game from './Game.js';
import Input from './utils/Input.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // Set canvas size
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Initialize Input
  const input = new Input();

  // Initialize Game
  const game = new Game(canvas, ctx, input);

  // UI Elements
  const ui = {
    mainMenu: document.getElementById('main-menu'),
    hud: document.getElementById('hud'),
    levelComplete: document.getElementById('level-complete'),
    gameOver: document.getElementById('game-over'),
    healthText: document.getElementById('health-text'),
    healthBar: document.getElementById('health-bar'),
    ammoCount: document.getElementById('ammo-count'),
    comboMultiplier: document.getElementById('combo-multiplier'),
    scoreDisplay: document.getElementById('score'),
    levelName: document.getElementById('level-name'),
    timeDisplay: document.getElementById('time-display'),
    stealthIndicator: document.getElementById('stealth-indicator')
  };

  // UI Callbacks
  game.onStateChange = (state) => {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    
    switch(state) {
      case 'MENU':
        ui.mainMenu.classList.add('active');
        break;
      case 'PLAYING':
        ui.hud.classList.add('active');
        break;
      case 'LEVEL_COMPLETE':
        ui.levelComplete.classList.add('active');
        document.getElementById('summary-score').innerText = game.stats.score;
        document.getElementById('summary-combo').innerText = `x${game.stats.maxCombo}`;
        document.getElementById('summary-time').innerText = game.stats.formattedTime;
        break;
      case 'GAME_OVER':
        ui.gameOver.classList.add('active');
        break;
    }
  };

  game.onHUDUpdate = (data) => {
    ui.healthText.innerText = `${Math.ceil(data.health)}/100`;
    ui.healthBar.style.width = `${Math.max(0, data.health)}%`;
    if (data.health <= 30) {
      ui.healthBar.style.background = 'linear-gradient(90deg, #ff003c, #ff4444)';
      ui.healthBar.style.boxShadow = 'var(--neon-glow-red)';
    } else {
      ui.healthBar.style.background = 'linear-gradient(90deg, #00f0ff, #0088ff)';
      ui.healthBar.style.boxShadow = 'var(--neon-glow)';
    }

    ui.ammoCount.innerText = data.ammo;
    ui.comboMultiplier.innerText = `x${data.combo}`;
    ui.scoreDisplay.innerText = data.score.toString().padStart(6, '0');
    ui.levelName.innerText = data.levelName;
    ui.timeDisplay.innerText = data.time;

    if (data.isStealth) {
      ui.stealthIndicator.classList.remove('hidden');
      ui.stealthIndicator.classList.add('active');
    } else {
      ui.stealthIndicator.classList.add('hidden');
      ui.stealthIndicator.classList.remove('active');
    }
  };

  // Button Listeners
  document.getElementById('btn-start').addEventListener('click', () => {
    game.startLevel(1);
  });

  document.getElementById('btn-next-level').addEventListener('click', () => {
    game.nextLevel();
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    game.startLevel(game.currentLevelIndex);
  });

  // Start Loop
  let lastTime = performance.now();
  function gameLoop(timestamp) {
    const dt = (timestamp - lastTime) / 1000; // seconds
    lastTime = timestamp;
    
    // Cap dt to prevent huge jumps if tab is inactive
    const deltaTime = Math.min(dt, 0.1);

    game.update(deltaTime);
    game.draw();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
