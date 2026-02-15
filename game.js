(function () {
  const TARGET_SIZE = 50;
  const INITIAL_TIME = 30;
  const SPAWN_INTERVAL_MS = 1500;
  const POINTS_HIT = 10;
  const PENALTY_MISS = 5;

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
    gameOverEl.classList.add('hidden');
    startBtn.disabled = true;
    startBtn.textContent = 'Старт...';
    updateScoreDisplay();
    startTimer();
    startSpawning();
  }

  /** Обработчик клика по зоне: попадание по мишени — очки и удаление; клик мимо — штраф. */
  zoneEl.addEventListener('click', function (e) {
    if (!isPlaying) return;
    if (e.target.classList.contains('target')) {
      hits++;
      score += POINTS_HIT;
      e.target.classList.add('hit');
      setTimeout(function () {
        if (e.target.parentNode) e.target.remove();
      }, 150);
      updateScoreDisplay();
    } else {
      misses++;
      score = Math.max(0, score - PENALTY_MISS);
      updateScoreDisplay();
    }
  });

  startBtn.addEventListener('click', startGame);

  updateTimerDisplay();
  updateScoreDisplay();
})();
