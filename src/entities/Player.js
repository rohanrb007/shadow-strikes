import Bullet from './Bullet.js';

export default class Player {
  constructor(game) {
    this.game = game;
    this.width = 30;
    this.height = 60;
    
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.speed = 300;
    this.jumpForce = 600;
    this.gravity = 1200;
    this.isGrounded = false;
    
    this.health = 100;
    this.ammo = 120;
    this.isStealth = false;
    
    this.shootCooldown = 0;
    this.shootRate = 0.1; // 10 shots per second
    
    this.direction = 1; // 1 for right, -1 for left
  }

  update(dt) {
    if (this.health <= 0) return;

    // Input handling
    this.isStealth = this.game.input.isDown('KeyC') || this.game.input.isDown('ControlLeft');
    
    let moveDir = 0;
    if (this.game.input.isDown('ArrowLeft') || this.game.input.isDown('KeyA')) {
      moveDir = -1;
      this.direction = -1;
    }
    if (this.game.input.isDown('ArrowRight') || this.game.input.isDown('KeyD')) {
      moveDir = 1;
      this.direction = 1;
    }

    const currentSpeed = this.isStealth ? this.speed * 0.4 : this.speed;
    this.vx = moveDir * currentSpeed;

    if ((this.game.input.isDown('ArrowUp') || this.game.input.isDown('KeyW') || this.game.input.isDown('Space')) && this.isGrounded) {
      this.vy = -this.jumpForce;
      this.isGrounded = false;
    }

    // Shooting
    this.shootCooldown -= dt;
    if (this.game.input.isDown('Enter') || this.game.input.isDown('KeyJ')) { // Simple fire key since we don't have mouse pos yet
      if (this.shootCooldown <= 0 && this.ammo > 0) {
        this.shoot();
      }
    }

    // Apply gravity
    this.vy += this.gravity * dt;

    // Apply movement
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Collision with platforms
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

    // Boundaries
    if (this.x < -1000) this.x = -1000;
    if (this.x > this.game.levelManager.currentLevelData.length + 1000) this.x = this.game.levelManager.currentLevelData.length + 1000;
  }

  shoot() {
    this.shootCooldown = this.shootRate;
    this.ammo--;
    
    // Spawn bullet
    this.game.bullets.push(new Bullet(this.game, this.x + (this.direction > 0 ? this.width : 0), this.y + this.height/2, this.direction, false));
    
    // Recoil and particles
    this.game.particles.emit(this.x + (this.direction > 0 ? this.width : 0), this.y + this.height/2, '#ffaa00', 5, 200, -this.direction);
  }

  draw(ctx) {
    if (this.health <= 0) return;

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.scale(this.direction, 1);
    
    // Draw character placeholder
    if (this.isStealth) {
      ctx.fillStyle = 'rgba(50, 100, 200, 0.5)'; // Ghostly in stealth
      ctx.fillRect(-this.width/2, 0, this.width, this.height/2); // Crouching
    } else {
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
      
      // Eye glow
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.fillRect(this.width/4, -this.height/4, 4, 4);
    }
    
    // Gun
    ctx.fillStyle = '#555';
    ctx.fillRect(0, -this.height/4 + (this.isStealth ? this.height/2 : 0), 20, 6);

    ctx.restore();
  }
}
