import Bullet from './Bullet.js';

export default class Enemy {
  constructor(game, x, y) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 60;
    this.vx = 0;
    this.vy = 0;
    this.gravity = 1200;
    this.isGrounded = false;
    
    this.health = 40;
    this.isDead = false;
    
    this.state = 'PATROL'; // PATROL, ALERT, ATTACK
    this.direction = Math.random() > 0.5 ? 1 : -1;
    this.patrolSpeed = 50;
    this.chaseSpeed = 150;
    
    this.visionRange = 400;
    this.visionAngle = Math.PI / 4; // 45 degrees
    
    this.patrolTimer = 0;
    this.shootCooldown = 0;
    
    // Store initial patrol bounds (simple)
    this.startX = x;
  }

  update(dt) {
    if (this.isDead) return;

    // Gravity and collision
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.isGrounded = false;
    const platforms = this.game.levelManager.platforms;
    for (let p of platforms) {
      if (this.x < p.x + p.width && this.x + this.width > p.x &&
          this.y + this.height > p.y && this.y + this.height - this.vy * dt <= p.y) {
        this.y = p.y - this.height;
        this.vy = 0;
        this.isGrounded = true;
      }
    }

    // AI Logic
    const player = this.game.player;
    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
    const dirToPlayer = Math.sign(player.x - this.x);
    
    // Vision Check
    let canSeePlayer = false;
    if (distToPlayer < this.visionRange) {
      // Check direction
      if (dirToPlayer === this.direction || distToPlayer < 50) {
        // If player is in stealth, reduce vision range
        const actualVisionRange = player.isStealth ? this.visionRange * 0.4 : this.visionRange;
        if (distToPlayer < actualVisionRange) {
          canSeePlayer = true;
        }
      }
    }

    if (canSeePlayer && player.health > 0) {
      this.state = 'ATTACK';
      this.direction = dirToPlayer;
    } else if (this.state === 'ATTACK') {
      this.state = 'ALERT';
      this.patrolTimer = 3.0; // Look around for 3 seconds
    }

    switch(this.state) {
      case 'PATROL':
        this.vx = this.direction * this.patrolSpeed;
        if (Math.abs(this.x - this.startX) > 200) {
          this.direction *= -1;
          this.startX = this.x;
        }
        break;
      case 'ALERT':
        this.vx = 0;
        this.patrolTimer -= dt;
        if (this.patrolTimer <= 0) {
          this.state = 'PATROL';
          this.startX = this.x;
        }
        break;
      case 'ATTACK':
        if (distToPlayer > 200) {
          this.vx = this.direction * this.chaseSpeed;
        } else {
          this.vx = 0; // Stop and shoot
        }
        
        this.shootCooldown -= dt;
        if (this.shootCooldown <= 0) {
          this.shootCooldown = 1.0; // 1 shot per second
          this.game.bullets.push(new Bullet(this.game, this.x + (this.direction > 0 ? this.width : 0), this.y + this.height/2, this.direction, true));
        }
        break;
    }
  }

  takeDamage(amount) {
    this.health -= amount;
    this.state = 'ATTACK'; // Immediately aggro on damage
    if (this.health <= 0) {
      this.isDead = true;
      this.game.particles.emit(this.x + this.width/2, this.y + this.height/2, '#ff003c', 20, 300);
      this.game.addCombo();
      this.game.addScore(100);
    }
  }

  draw(ctx) {
    if (this.isDead) return;

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.scale(this.direction, 1);
    
    // Draw Enemy
    ctx.fillStyle = '#ff003c';
    ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    
    // Vision Cone (if Patrol or Alert)
    if (this.state !== 'ATTACK') {
      ctx.fillStyle = this.state === 'ALERT' ? 'rgba(255, 170, 0, 0.2)' : 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(this.visionRange, -this.visionRange * Math.tan(this.visionAngle/2) - 10);
      ctx.lineTo(this.visionRange, this.visionRange * Math.tan(this.visionAngle/2) - 10);
      ctx.fill();
    } else {
      // Exclamation mark
      ctx.fillStyle = '#ffaa00';
      ctx.font = '20px Orbitron';
      ctx.fillText('!', -5, -this.height/2 - 10);
    }
    
    // Eye glow
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#ff003c';
    ctx.shadowBlur = 10;
    ctx.fillRect(this.width/4, -this.height/4, 4, 4);

    ctx.restore();
  }
}
