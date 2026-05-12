export default class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, color, count, speed, dirX = null) {
    for (let i = 0; i < count; i++) {
      const angle = dirX !== null 
        ? (dirX > 0 ? Math.random() * Math.PI/2 - Math.PI/4 : Math.PI + Math.random() * Math.PI/2 - Math.PI/4) 
        : Math.random() * Math.PI * 2;
      
      const v = speed * (0.5 + Math.random() * 0.5);
      
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: 1.0,
        color: color,
        size: 2 + Math.random() * 3
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt; // gravity for particles
      p.life -= dt * 2; // half second lifetime

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    this.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;
  }

  clear() {
    this.particles = [];
  }
}
