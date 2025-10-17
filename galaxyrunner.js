(function(){
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const restartBtn = document.getElementById('restart');

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  // Game state
  let running = true;
  let score = 0;
  let best = Number(localStorage.getItem('gr_best') || 0);
  bestEl.textContent = String(best);

  // Player spaceship
  const player = {
    x: 80,
    y: HEIGHT/2,
    w: 36,
    h: 22,
    speed: 4.2,
    vy: 0
  };

  // Entities
  const asteroids = [];
  const stars = [];
  const particles = [];

  // Input
  const keys = { up:false, down:false };
  window.addEventListener('keydown', e => {
    if (e.key === 'w' || e.key === 'ArrowUp') keys.up = true;
    if (e.key === 's' || e.key === 'ArrowDown') keys.down = true;
  });
  window.addEventListener('keyup', e => {
    if (e.key === 'w' || e.key === 'ArrowUp') keys.up = false;
    if (e.key === 's' || e.key === 'ArrowDown') keys.down = false;
  });

  canvas.addEventListener('pointerdown', () => { keys.up = true; });
  canvas.addEventListener('pointerup', () => { keys.up = false; });

  restartBtn.addEventListener('click', () => {
    reset();
  });

  function reset(){
    running = true;
    score = 0;
    asteroids.length = 0;
    stars.length = 0;
    particles.length = 0;
    player.y = HEIGHT/2;
    loop(0);
  }

  // Helpers
  function rand(min, max){ return Math.random() * (max - min) + min; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function rectsOverlap(a, b){ return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  // Spawn logic
  let lastAst = 0, lastStar = 0;
  function maybeSpawn(t){
    if (t - lastAst > 850){
      lastAst = t;
      asteroids.push({ x: WIDTH + 20, y: rand(20, HEIGHT-40), w: rand(24,40), h: rand(24,40), vx: rand(3.2, 5.2) });
    }
    if (t - lastStar > 650){
      lastStar = t;
      stars.push({ x: WIDTH + 20, y: rand(20, HEIGHT-20), w: 14, h: 14, vx: 3.4 });
    }
  }

  function burst(x, y, color){
    for (let i=0;i<14;i++){
      particles.push({ x, y, vx: rand(-2,2), vy: rand(-2,2), life: rand(20,40), color });
    }
  }

  // Update
  function update(dt, t){
    // Player movement
    if (keys.up) player.vy = -player.speed;
    else if (keys.down) player.vy = player.speed;
    else player.vy *= 0.85;
    player.y += player.vy;
    player.y = clamp(player.y, 0, HEIGHT - player.h);

    // Asteroids
    for (let i=asteroids.length-1;i>=0;i--){
      const a = asteroids[i];
      a.x -= a.vx;
      if (a.x + a.w < -20) asteroids.splice(i,1);
      if (rectsOverlap(player, a)){
        running = false;
        burst(player.x + player.w/2, player.y + player.h/2, '#ff8b8b');
      }
    }

    // Stars (collectibles)
    for (let i=stars.length-1;i>=0;i--){
      const s = stars[i];
      s.x -= s.vx;
      if (s.x + s.w < -20) stars.splice(i,1);
      if (rectsOverlap(player, s)){
        score += 10;
        burst(s.x + s.w/2, s.y + s.h/2, '#ffd166');
        stars.splice(i,1);
      }
    }

    // Particles
    for (let i=particles.length-1;i>=0;i--){
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.life -= 1;
      if (p.life <= 0) particles.splice(i,1);
    }

    // Score
    score += dt * 0.008; // passive score
    scoreEl.textContent = String(Math.floor(score));
  }

  // Render
  function draw(){
    // Background starscape
    ctx.fillStyle = '#050816';
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.fillStyle = 'rgba(110,168,254,.25)';
    for (let i=0;i<60;i++){
      const x = (i*73 + (Date.now()/30)) % WIDTH;
      const y = (i*131) % HEIGHT;
      ctx.fillRect(WIDTH - x, y, 2, 2);
    }

    // Player (simple ship)
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = '#6ea8fe';
    ctx.fillRect(0, 6, player.w, 10);
    ctx.beginPath();
    ctx.moveTo(player.w, 0);
    ctx.lineTo(player.w, player.h);
    ctx.lineTo(player.w + 10, player.h/2);
    ctx.closePath();
    ctx.fill();
    // Thruster
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-8, 9, 8, 4);
    ctx.restore();

    // Asteroids
    ctx.fillStyle = '#8b95a5';
    asteroids.forEach(a => {
      ctx.fillRect(a.x, a.y, a.w, a.h);
    });

    // Stars (collectibles)
    ctx.fillStyle = '#ffd166';
    stars.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x + s.w/2, s.y + s.h/2, 5, 0, Math.PI*2);
      ctx.fill();
    });

    // Particles
    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life/40);
      ctx.fillRect(p.x, p.y, 2, 2);
      ctx.globalAlpha = 1;
    });

    if (!running){
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(0,0,WIDTH,HEIGHT);
      ctx.fillStyle = '#e6e9f2';
      ctx.font = 'bold 28px Inter, system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Game Over', WIDTH/2, HEIGHT/2 - 20);
      ctx.font = '600 16px Inter, system-ui';
      ctx.fillText('Clique em Reiniciar para jogar novamente', WIDTH/2, HEIGHT/2 + 10);
    }
  }

  // Loop
  let prev = 0;
  function loop(t){
    const dt = Math.min(32, t - prev);
    prev = t;
    if (running){
      maybeSpawn(t);
      update(dt, t);
    } else {
      if (score > best){ best = Math.floor(score); localStorage.setItem('gr_best', String(best)); bestEl.textContent = String(best); }
    }
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();


