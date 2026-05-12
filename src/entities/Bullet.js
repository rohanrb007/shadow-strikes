export default class Bullet {
  constructor(game, x, y, direction, isEnemy) {
    this.game = game;
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.isEnemy = isEnemy;
    
    this.speed = 1000;
    this.radius = 3;
    this.isDead = false;
    this.damage = 20;
    this.lifeTime = 2.0;
  }

  update(dt) {
    if (this.isDead) return;

    this.lifeTime -= dt;
    if (this.lifeTime <= 0) {
      this.isDead = true;
      return;
    }

    this.x += this.direction * this.speed * dt;

    // Check collision with platforms
    for (let p of this.game.levelManager.platforms) {
      if (this.x > p.x && this.x < p.x + p.width && this.y > p.y && this.y < p.y + p.height) {
        this.isDead = true;
        this.game.particles.emit(this.x, this.y, '#fff', 3, 100, -this.direction);
        return;
      }
    }

    // Check entity collisions
    if (this.isEnemy) {
      const player = this.game.player;
      if (this.x > player.x && this.x < player.x + player.width &&
          this.y > player.y && this.y < player.y + player.height) {
        this.isDead = true;
        player.health -= this.damage;
        this.game.particles.emit(this.x, this.y, '#f00', 10, 200);
      }
    } else {
      for (let enemy of this.game.enemies) {
        if (!enemy.isDead && this.x > enemy.x && this.x < enemy.x + enemy.width &&
            this.y > enemy.y && this.y < enemy.y + enemy.height) {
          this.isDead = true;
          enemy.takeDamage(this.damage);
          this.game.particles.emit(this.x, this.y, '#f00', 5, 200);
          return;
        }
      }
    }
  }

  draw(ctx) {
    if (this.isDead) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    
    ctx.fillStyle = this.isEnemy ? '#ff003c' : '#00f0ff';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    
    // Bullet trail
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-this.direction * 20, 0);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
