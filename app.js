(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');
  const restartBtn = document.getElementById('restartBtn');
  const pauseBtn = document.getElementById('pauseBtn');

  const GRID_SIZE = 20;
  let tileCount, cellSize;
  let snake, food, direction, nextDirection;
  let score, highScore;
  let gameOver, paused, win;
  let gameLoop;
  let gameSpeed = 150;

  function resizeCanvas() {
    const container = canvas.parentElement;
    const maxW = Math.min(container.clientWidth - 32, 500);
    canvas.width = Math.floor(maxW / GRID_SIZE) * GRID_SIZE;
    canvas.height = canvas.width;
    tileCount = canvas.width / GRID_SIZE;
    cellSize = GRID_SIZE;
  }

  function init() {
    resizeCanvas();
    snake = [{ x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameOver = false;
    win = false;
    paused = false;
    pauseBtn.textContent = '暫停';
    highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
    highScoreEl.textContent = highScore;
    spawnFood();
    draw();
  }

  function spawnFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount),
      };
    } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function update() {
    if (gameOver || paused || win) return;

    direction = { ...nextDirection };
    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
      gameOver = true;
      return;
    }

    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      gameOver = true;
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      if (score > highScore) {
        highScore = score;
        highScoreEl.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
      }
      if (snake.length === tileCount * tileCount) {
        win = true;
        return;
      }
      spawnFood();
    } else {
      snake.pop();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#16213e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < tileCount; i++) {
      for (let j = 0; j < tileCount; j++) {
        if ((i + j) % 2 === 0) {
          ctx.fillStyle = '#1a1a3e';
          ctx.fillRect(i * cellSize, j * cellSize, cellSize, cellSize);
        }
      }
    }

    ctx.fillStyle = '#e74c3c';
    ctx.shadowColor = '#e74c3c';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    const fx = food.x * cellSize + cellSize / 2;
    const fy = food.y * cellSize + cellSize / 2;
    const r = cellSize / 2 - 2;
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    snake.forEach((seg, i) => {
      const t = i / snake.length;
      const g = Math.floor(180 + t * 75);
      ctx.fillStyle = i === 0 ? '#00d2ff' : `rgb(0, ${g}, 100)`;
      ctx.shadowColor = i === 0 ? '#00d2ff' : 'transparent';
      ctx.shadowBlur = i === 0 ? 10 : 0;
      const pad = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(
        seg.x * cellSize + pad,
        seg.y * cellSize + pad,
        cellSize - pad * 2,
        cellSize - pad * 2,
        4
      );
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    if (gameOver) {
      drawOverlay('遊戲結束', '#e74c3c');
    } else if (win) {
      drawOverlay('🎉 你贏了！', '#f5a623');
    } else if (paused) {
      drawOverlay('暫停', '#888');
    }
  }

  function drawOverlay(text, color) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    ctx.font = `bold ${cellSize * 2}px 'Segoe UI', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }

  function step() {
    update();
    draw();
  }

  function startLoop() {
    stopLoop();
    gameLoop = setInterval(step, gameSpeed);
  }

  function stopLoop() {
    if (gameLoop) {
      clearInterval(gameLoop);
      gameLoop = null;
    }
  }

  function restart() {
    stopLoop();
    init();
    startLoop();
  }

  function togglePause() {
    if (gameOver || win) return;
    paused = !paused;
    pauseBtn.textContent = paused ? '繼續' : '暫停';
    draw();
  }

  document.addEventListener('keydown', (e) => {
    const keyMap = {
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      w: { x: 0, y: -1 },
      s: { x: 0, y: 1 },
      a: { x: -1, y: 0 },
      d: { x: 1, y: 0 },
    };
    const k = keyMap[e.key];
    if (k && (direction.x + k.x !== 0 || direction.y + k.y !== 0)) {
      e.preventDefault();
      nextDirection = k;
    }
    if (e.key === ' ' || e.key === 'p') {
      e.preventDefault();
      togglePause();
    }
  });

  document.querySelectorAll('.dir-btn').forEach((btn) => {
    const dirMap = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    btn.addEventListener('click', () => {
      const k = dirMap[btn.dataset.dir];
      if (k && (direction.x + k.x !== 0 || direction.y + k.y !== 0)) {
        nextDirection = k;
      }
    });
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const k = dirMap[btn.dataset.dir];
      if (k && (direction.x + k.x !== 0 || direction.y + k.y !== 0)) {
        nextDirection = k;
      }
    }, { passive: false });
  });

  let touchStartX, touchStartY;
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  canvas.addEventListener('touchend', (e) => {
    if (!touchStartX || !touchStartY) return;
    const rect = canvas.getBoundingClientRect();
    const endX = touchStartX;
    const endY = touchStartY;
    const dx = endX - rect.left - canvas.width / 2;
    const dy = endY - rect.top - canvas.height / 2;
    const k = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 })
      : (dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
    if (direction.x + k.x !== 0 || direction.y + k.y !== 0) {
      nextDirection = k;
    }
    touchStartX = touchStartY = null;
  }, { passive: true });

  restartBtn.addEventListener('click', restart);
  pauseBtn.addEventListener('click', togglePause);

  window.addEventListener('resize', () => {
    resizeCanvas();
    draw();
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js');
  }

  init();
  startLoop();
})();
