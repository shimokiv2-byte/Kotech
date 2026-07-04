/**
 * KOTECH - Celebrations & Animations Module
 * Confetti, sparkles, and celebratory effects for student achievements
 */

const Celebrations = {
  _canvas: null,
  _ctx: null,
  _particles: [],
  _animFrame: null,

  /* ── Initialize canvas ── */
  _initCanvas() {
    if (this._canvas) {
      this._canvas.remove();
    }
    this._canvas = document.createElement('canvas');
    this._canvas.id = 'celebration-canvas';
    this._canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;';
    document.body.appendChild(this._canvas);
    this._canvas.width = window.innerWidth;
    this._canvas.height = window.innerHeight;
    this._ctx = this._canvas.getContext('2d');
  },

  /* ── Confetti burst (for passing quizzes, unlocking files) ── */
  confetti(options = {}) {
    const {
      particleCount = 150,
      spread = 70,
      startVelocity = 45,
      colors = ['#6c5ce7', '#a29bfe', '#fd79a8', '#ffeaa7', '#00cec9', '#55efc4', '#ff7675', '#fab1a0'],
      duration = 3000,
      origin = { x: 0.5, y: 0.5 }
    } = options;

    this._initCanvas();
    this._particles = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.random() * spread - spread / 2) * (Math.PI / 180);
      const velocity = startVelocity * (0.5 + Math.random() * 0.5);
      this._particles.push({
        x: this._canvas.width * origin.x,
        y: this._canvas.height * origin.y,
        vx: Math.cos(angle) * velocity * (Math.random() > 0.5 ? 1 : -1),
        vy: -Math.sin(angle + Math.PI / 4) * velocity + (Math.random() - 0.5) * 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        gravity: 0.5 + Math.random() * 0.3,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'rect' : (Math.random() > 0.5 ? 'circle' : 'star'),
        wobble: Math.random() * 10,
        wobbleSpeed: Math.random() * 0.1 + 0.05,
        ticks: 0,
      });
    }

    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration || this._particles.length === 0) {
        this._cleanup();
        return;
      }

      this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);

      this._particles = this._particles.filter(p => {
        p.ticks++;
        p.x += p.vx * 0.5;
        p.vy += p.gravity;
        p.y += p.vy * 0.5;
        p.rotation += p.rotationSpeed;
        p.wobble += p.wobbleSpeed;
        p.vx *= 0.99;
        p.opacity = Math.max(0, 1 - (elapsed / duration));

        if (p.y > this._canvas.height + 20) return false;

        this._ctx.save();
        this._ctx.translate(p.x + Math.sin(p.wobble) * 3, p.y);
        this._ctx.rotate((p.rotation * Math.PI) / 180);
        this._ctx.globalAlpha = p.opacity;
        this._ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          this._ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === 'circle') {
          this._ctx.beginPath();
          this._ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          this._ctx.fill();
        } else {
          this._drawStar(0, 0, 5, p.size / 2, p.size / 4);
        }

        this._ctx.restore();
        return true;
      });

      this._animFrame = requestAnimationFrame(animate);
    };

    animate();
  },

  /* ── Fireworks (for high scores) ── */
  fireworks(duration = 4000) {
    this._initCanvas();
    this._particles = [];
    const startTime = Date.now();
    const colors = ['#6c5ce7', '#a29bfe', '#fd79a8', '#ffeaa7', '#00cec9', '#55efc4', '#ff7675'];

    const launchFirework = () => {
      const x = Math.random() * this._canvas.width * 0.6 + this._canvas.width * 0.2;
      const targetY = Math.random() * this._canvas.height * 0.4 + 50;
      const color = colors[Math.floor(Math.random() * colors.length)];

      // Create burst particles
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 / 40) * i;
        const velocity = 3 + Math.random() * 4;
        this._particles.push({
          x, y: targetY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          color,
          size: 3 + Math.random() * 2,
          gravity: 0.08,
          opacity: 1,
          decay: 0.015 + Math.random() * 0.01,
          shape: 'circle',
          trail: [],
        });
      }
    };

    // Launch multiple fireworks over time
    let launchCount = 0;
    const launchInterval = setInterval(() => {
      if (Date.now() - startTime > duration * 0.7 || launchCount > 8) {
        clearInterval(launchInterval);
        return;
      }
      launchFirework();
      launchCount++;
    }, 400);

    launchFirework(); // initial burst

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        clearInterval(launchInterval);
        this._cleanup();
        return;
      }

      this._ctx.fillStyle = 'rgba(0,0,0,0.15)';
      this._ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);

      this._particles = this._particles.filter(p => {
        p.x += p.vx;
        p.vy += p.gravity;
        p.y += p.vy;
        p.opacity -= p.decay;

        if (p.opacity <= 0) return false;

        this._ctx.save();
        this._ctx.globalAlpha = p.opacity;
        this._ctx.fillStyle = p.color;
        this._ctx.shadowBlur = 8;
        this._ctx.shadowColor = p.color;
        this._ctx.beginPath();
        this._ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this._ctx.fill();
        this._ctx.restore();

        return true;
      });

      this._animFrame = requestAnimationFrame(animate);
    };

    animate();
  },

  /* ── Sparkle effect (for unlocking) ── */
  sparkle(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const centerX = (rect.left + rect.right) / 2 / window.innerWidth;
    const centerY = (rect.top + rect.bottom) / 2 / window.innerHeight;
    
    this.confetti({
      particleCount: 60,
      spread: 90,
      startVelocity: 25,
      duration: 1800,
      origin: { x: centerX, y: centerY },
      colors: ['#6c5ce7', '#a29bfe', '#ffeaa7', '#55efc4', '#fd79a8'],
    });
  },

  /* ── Sad rain (for failing) ── */
  sadRain(duration = 3000) {
    this._initCanvas();
    this._particles = [];
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        this._cleanup();
        return;
      }

      this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);

      // Add new rain drops
      if (Math.random() > 0.3) {
        this._particles.push({
          x: Math.random() * this._canvas.width,
          y: -10,
          vx: -1,
          vy: 6 + Math.random() * 8,
          size: 1.5 + Math.random() * 1.5,
          length: 15 + Math.random() * 15,
          opacity: 0.3 + Math.random() * 0.4,
          color: '#a29bfe',
        });
      }

      this._particles = this._particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y > this._canvas.height + 20) return false;

        this._ctx.save();
        this._ctx.globalAlpha = p.opacity * Math.max(0, 1 - (elapsed / duration));
        this._ctx.strokeStyle = p.color;
        this._ctx.lineWidth = p.size;
        this._ctx.lineCap = 'round';
        this._ctx.beginPath();
        this._ctx.moveTo(p.x, p.y);
        this._ctx.lineTo(p.x + p.vx * 2, p.y - p.length);
        this._ctx.stroke();
        this._ctx.restore();

        return true;
      });

      this._animFrame = requestAnimationFrame(animate);
    };

    animate();
  },

  /* ── Draw star shape ── */
  _drawStar(cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    let x = cx, y = cy;
    const step = Math.PI / spikes;

    this._ctx.beginPath();
    this._ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      this._ctx.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      this._ctx.lineTo(x, y);
      rot += step;
    }
    this._ctx.lineTo(cx, cy - outerRadius);
    this._ctx.closePath();
    this._ctx.fill();
  },

  /* ── Cleanup ── */
  _cleanup() {
    if (this._animFrame) {
      cancelAnimationFrame(this._animFrame);
      this._animFrame = null;
    }
    if (this._canvas) {
      this._canvas.remove();
      this._canvas = null;
      this._ctx = null;
    }
    this._particles = [];
  },

  /* ── Quiz result celebration (auto-picks effect based on score) ── */
  celebrateScore(score) {
    if (score >= 90) {
      // Perfect / Excellent – fireworks!
      this.fireworks(4500);
    } else if (score >= 75) {
      // Good job – confetti
      this.confetti({
        particleCount: 120,
        spread: 80,
        duration: 3000,
        origin: { x: 0.5, y: 0.4 },
      });
    } else if (score >= 60) {
      // Passed – small confetti
      this.confetti({
        particleCount: 50,
        spread: 40,
        startVelocity: 30,
        duration: 2000,
        colors: ['#ffeaa7', '#fab1a0', '#a29bfe'],
        origin: { x: 0.5, y: 0.4 },
      });
    } else {
      // Failed – sad rain
      this.sadRain(2500);
    }
  },

  /* ── Unlock celebration ── */
  celebrateUnlock() {
    this.confetti({
      particleCount: 80,
      spread: 100,
      startVelocity: 35,
      duration: 2200,
      colors: ['#6c5ce7', '#a29bfe', '#55efc4', '#ffeaa7', '#fd79a8'],
      origin: { x: 0.5, y: 0.6 },
    });
  },
};

window.Celebrations = Celebrations;
