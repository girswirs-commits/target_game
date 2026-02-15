(function () {
  const TARGET_SIZE = 50;
  const INITIAL_TIME = 30;
  const SPAWN_INTERVAL_MS = 1500;
  const POINTS_HIT = 10;
  const PENALTY_MISS = 5;
  const BONUS_EXTRA_POINTS = 10;
  const BONUS_DURATION_MS = 5000;
  const CONSECUTIVE_FOR_STAR = 10;

  const zoneEl = document.getElementById('gameZone');
  const timerEl = document.getElementById('timer');
  const scoreEl = document.getElementById('score');
  const startBtn = document.getElementById('startBtn');
  const gameOverEl = document.getElementById('gameOver');
  const finalScoreEl = document.getElementById('finalScore');
  const hitsCountEl = document.getElementById('hitsCount');
  const missesCountEl = document.getElementById('missesCount');

  let timeLeft = 0;
  let timerId = null;
  let spawnId = null;
  let score = 0;
  let hits = 0;
  let misses = 0;
  let isPlaying = false;
  let consecutiveHits = 0;
  let bonusActive = false;
  let bonusEndTime = 0;
  let starSpawned = false;
  let bonusTimeoutId = null;

  /** Возвращает случайные координаты left/top в пределах игровой зоны (мишень не выходит за границы). */
  function getRandomPosition(zoneElement, targetSize) {
    const w = zoneElement.offsetWidth - targetSize;
    const h = zoneElement.offsetHeight - targetSize;
    return {
      left: Math.floor(Math.random() * Math.max(0, w)),
      top: Math.floor(Math.random() * Math.max(0, h))
    };
  }

  /** Обновляет отображение таймера и подсвечивает красным при малом остатке времени. */
  function updateTimerDisplay() {
    timerEl.textContent = timeLeft;
    timerEl.classList.toggle('low', timeLeft > 0 && timeLeft <= 10);
  }

  /** Выводит текущие очки в интерфейс. */
  function updateScoreDisplay() {
    scoreEl.textContent = score;
  }

  /** Создаёт одну мишень (skull.png) в случайном месте игровой зоны и добавляет её в DOM. */
  function createTarget() {
    if (!isPlaying) return;
    const target = document.createElement('img');
    target.className = 'target';
    target.src = 'skull.png';
    target.alt = 'Мишень';
    const pos = getRandomPosition(zoneEl, TARGET_SIZE);
    target.style.left = pos.left + 'px';
    target.style.top = pos.top + 'px';
    zoneEl.appendChild(target);
  }

  /** Появляется при 10 попаданиях подряд; при клике даёт бонус к очкам на 5 секунд. */
  function spawnStar() {
    if (starSpawned || !isPlaying) return;
    const star = document.createElement('img');
    star.className = 'bonus-star';
    star.src = 'star.png';
    star.alt = 'Бонус';
    const pos = getRandomPosition(zoneEl, TARGET_SIZE);
    star.style.left = pos.left + 'px';
    star.style.top = pos.top + 'px';
    zoneEl.appendChild(star);
    starSpawned = true;
  }

  /** Включает бонус к очкам на 5 секунд и обновляет индикатор. */
  function activateBonus() {
    bonusActive = true;
    bonusEndTime = Date.now() + BONUS_DURATION_MS;
    if (bonusTimeoutId) clearTimeout(bonusTimeoutId);
    bonusTimeoutId = setTimeout(function () {
      bonusActive = false;
      bonusTimeoutId = null;
      updateBonusIndicator();



    }, BONUS_DURATION_MS);
    updateBonusIndicator();
  }

  /** Показывает или скрывает надпись о активном бонусе. */
  function updateBonusIndicator() {
    const el = document.getElementById('bonusIndicator');
    if (!el) return;
    el.classList.toggle('visible', bonusActive);
    if (bonusActive) el.textContent = 'Бонус +' + BONUS_EXTRA_POINTS + ' очков!';
  }

  /** Запускает обратный отсчёт; по истечении времени вызывает endGame(). */
  function startTimer() {
    timeLeft = INITIAL_TIME;
    updateTimerDisplay();
    timerId = setInterval(function () {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerId);
        timerId = null;
        endGame();
      }
    }, 1000);
  }

  /** Запускает периодическое появление мишеней (сразу одну и далее по интервалу). */
  function startSpawning() {
    createTarget();
    spawnId = setInterval(createTarget, SPAWN_INTERVAL_MS);
  }

  /** Останавливает таймер и спавн, удаляет мишени, показывает итог и кнопку «Играть снова». */
  function endGame() {
    isPlaying = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (spawnId) {
      clearInterval(spawnId);
      spawnId = null;
    }
    const targets = zoneEl.querySelectorAll('.target');
    targets.forEach(function (t) { t.remove(); });
    const stars = zoneEl.querySelectorAll('.bonus-star');
    stars.forEach(function (s) { s.remove(); });
    if (bonusTimeoutId) clearTimeout(bonusTimeoutId);
    starSpawned = false;
    bonusActive = false;
    finalScoreEl.textContent = score;
    hitsCountEl.textContent = hits;
    missesCountEl.textContent = misses;
    gameOverEl.classList.remove('hidden');
    startBtn.disabled = false;
    startBtn.textContent = 'Играть снова';
  }

  /** Сбрасывает состояние, скрывает экран окончания и запускает раунд (таймер + появление мишеней). */
  function startGame() {
    isPlaying = true;
    score = 0;
    hits = 0;
    misses = 0;
    consecutiveHits = 0;
    bonusActive = false;
    starSpawned = false;
    if (bonusTimeoutId) clearTimeout(bonusTimeoutId);
    bonusTimeoutId = null;
    gameOverEl.classList.add('hidden');
    startBtn.disabled = true;
    startBtn.textContent = 'Старт...';
    updateScoreDisplay();
    startTimer();
    startSpawning();
  }

  /** Обработчик клика по зоне: мишень — очки (с бонусом при активном); звезда — активация бонуса; промах — штраф. */
  zoneEl.addEventListener('click', function (e) {
    if (!isPlaying) return;
    if (e.target.classList.contains('bonus-star')) {
      e.target.remove();
      starSpawned = false;
      activateBonus();
      return;
    }
    if (e.target.classList.contains('target')) {
      hits++;
      if (bonusActive && Date.now() >= bonusEndTime) bonusActive = false;
      const points = POINTS_HIT + (bonusActive ? BONUS_EXTRA_POINTS : 0);
      score += points;
      consecutiveHits++;
      if (consecutiveHits === CONSECUTIVE_FOR_STAR) {
        spawnStar();
        consecutiveHits = 0;
      }
      e.target.classList.add('hit');
      setTimeout(function () {
        if (e.target.parentNode) e.target.remove();
      }, 150);
      updateScoreDisplay();
    } else {
      misses++;
      consecutiveHits = 0;
      score = Math.max(0, score - PENALTY_MISS);
      updateScoreDisplay();
    }
  });

  startBtn.addEventListener('click', startGame);

  updateTimerDisplay();
  updateScoreDisplay();
  updateBonusIndicator();
})();
