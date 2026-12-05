(() => {
  const photoButton = document.querySelector('#photoButton');
  const photoFrame = document.querySelector('#photoFrame');
  const photoUpload = document.querySelector('#photoUpload');
  const portrait = document.querySelector('#portrait');
  const motionButton = document.querySelector('#motionButton');
  const toast = document.querySelector('#toast');
  let toastTimer;
  let motionEnabled = false;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  const flowers = ['✿', '❀', '✾', '❁', '✽', '🌸', '♡', '✧'];
  const flowerColors = ['#e77da2', '#f0a3ba', '#d9759a', '#f4c27e', '#fff0f4', '#ba78a0'];
  function burstFlowers(x, y, amount = 30) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = reduced ? Math.min(amount, 8) : amount;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      const angle = (Math.PI * 2 * i / count) + (Math.random() - .5) * .5;
      const distance = 90 + Math.random() * Math.min(window.innerWidth * .28, 240);
      petal.className = 'flower-particle';
      petal.textContent = flowers[Math.floor(Math.random() * flowers.length)];
      petal.setAttribute('aria-hidden', 'true');
      petal.style.setProperty('--x', `${x}px`);
      petal.style.setProperty('--y', `${y}px`);
      petal.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      petal.style.setProperty('--dy', `${Math.sin(angle) * distance - 40}px`);
      petal.style.setProperty('--size', `${16 + Math.random() * 24}px`);
      petal.style.setProperty('--scale', `${.55 + Math.random() * 1.15}`);
      petal.style.setProperty('--spin', `${Math.random() * 540 - 270}deg`);
      petal.style.setProperty('--duration', `${1.2 + Math.random() * 1.3}s`);
      petal.style.setProperty('--color', flowerColors[Math.floor(Math.random() * flowerColors.length)]);
      document.body.appendChild(petal);
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
    }
    photoFrame.classList.remove('celebrate');
    requestAnimationFrame(() => photoFrame.classList.add('celebrate'));
    setTimeout(() => photoFrame.classList.remove('celebrate'), 850);
  }

  photoButton.addEventListener('click', (event) => {
    burstFlowers(event.clientX || window.innerWidth / 2, event.clientY || window.innerHeight / 3);
    showToast('A little flower shower, just for you ♡');
  });

  photoUpload.addEventListener('change', () => {
    const file = photoUpload.files && photoUpload.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      portrait.src = reader.result;
      showToast('Your photo is ready — tap it for magic!');
    });
    reader.readAsDataURL(file);
  });

  function applyTilt(x, y) {
    document.documentElement.style.setProperty('--mx', `${x * 5}deg`);
    document.documentElement.style.setProperty('--my', `${-y * 5}deg`);
    document.documentElement.style.setProperty('--px', `${x * 12}px`);
    document.documentElement.style.setProperty('--py', `${y * 12}px`);
  }
  document.addEventListener('pointermove', (event) => {
    if (motionEnabled || event.pointerType === 'touch') return;
    const x = (event.clientX / window.innerWidth - .5) * 2;
    const y = (event.clientY / window.innerHeight - .5) * 2;
    applyTilt(x, y);
  }, { passive: true });

  async function enableMotion() {
    if (typeof DeviceOrientationEvent === 'undefined') {
      showToast('Your browser is keeping things still — the flowers still work ♡');
      return;
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') {
          showToast('Motion access wasn’t enabled. No worries ♡');
          return;
        }
      }
      window.addEventListener('deviceorientation', (event) => {
        if (event.gamma == null || event.beta == null) return;
        applyTilt(Math.max(-1, Math.min(1, event.gamma / 28)), Math.max(-1, Math.min(1, (event.beta - 35) / 35)));
      }, { passive: true });
      motionEnabled = true;
      motionButton.classList.add('active');
      motionButton.innerHTML = '<span>✦</span> motion is on';
      showToast('Tilt your phone and watch the magic move ✨');
    } catch (error) {
      showToast('Motion isn’t available here, but the magic is ♡');
    }
  }
  motionButton.addEventListener('click', enableMotion);

  // A soft, occasional petal drift keeps the scene alive without taxing the phone.
  setInterval(() => {
    if (document.hidden || document.querySelectorAll('.flower-particle').length > 18) return;
    const petal = document.createElement('span');
    petal.className = 'flower-particle ambient-petal';
    petal.textContent = flowers[Math.floor(Math.random() * 5)];
    petal.setAttribute('aria-hidden', 'true');
    petal.style.setProperty('--x', `${Math.random() * 100}vw`);
    petal.style.setProperty('--y', `${window.innerHeight + 20}px`);
    petal.style.setProperty('--dx', `${Math.random() * 100 - 50}px`);
    petal.style.setProperty('--spin', `${Math.random() * 300 - 150}deg`);
    petal.style.setProperty('--size', `${12 + Math.random() * 12}px`);
    petal.style.setProperty('--duration', `${7 + Math.random() * 6}s`);
    petal.style.setProperty('--color', flowerColors[Math.floor(Math.random() * flowerColors.length)]);
    document.body.appendChild(petal);
    petal.addEventListener('animationend', () => petal.remove(), { once: true });
  }, 2100);

  // Catch-the-wish game.
  const catchStage = document.querySelector('#catchStage');
  const catchStart = document.querySelector('#catchStart');
  const catchScore = document.querySelector('#catchScore');
  const catchPrompt = document.querySelector('#catchPrompt');
  const catchStatus = document.querySelector('#catchStatus');
  let caught = 0;
  let gameActive = false;
  let spawnTimer;
  let gameTimer;
  const targetCount = 8;

  function finishCatchGame(won) {
    gameActive = false;
    clearInterval(spawnTimer);
    clearTimeout(gameTimer);
    catchStage.querySelectorAll('.star-target').forEach((target) => target.remove());
    catchPrompt.hidden = false;
    catchPrompt.textContent = won ? 'You caught every wish! ✨' : 'The wishes are still here ♡';
    catchStatus.textContent = won ? 'A whole sky full of wishes, all for you!' : `You caught ${caught} — your wishes never run out.`;
    catchStart.textContent = won ? 'Play again' : 'Try again';
    if (won) burstFlowers(window.innerWidth / 2, window.innerHeight / 2, 20);
  }
  function spawnStar() {
    if (!gameActive) return;
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'star-target';
    star.textContent = Math.random() > .35 ? '✦' : '✧';
    star.setAttribute('aria-label', 'Catch this birthday wish');
    const maxX = Math.max(12, catchStage.clientWidth - 48);
    const maxY = Math.max(42, catchStage.clientHeight - 48);
    star.style.left = `${Math.random() * maxX}px`;
    star.style.top = `${28 + Math.random() * (maxY - 20)}px`;
    star.addEventListener('click', () => {
      if (!gameActive) return;
      caught += 1;
      catchScore.textContent = `${caught} / ${targetCount}`;
      star.remove();
      if (caught >= targetCount) finishCatchGame(true);
    }, { once: true });
    catchStage.appendChild(star);
    setTimeout(() => star.remove(), 2200);
  }
  catchStart.addEventListener('click', () => {
    clearInterval(spawnTimer);
    clearTimeout(gameTimer);
    caught = 0;
    gameActive = true;
    catchScore.textContent = `0 / ${targetCount}`;
    catchPrompt.hidden = true;
    catchStatus.textContent = 'Quick! Tap the stars ✨';
    catchStart.textContent = 'Playing…';
    for (let i = 0; i < 3; i += 1) spawnStar();
    spawnTimer = setInterval(spawnStar, 850);
    gameTimer = setTimeout(() => finishCatchGame(false), 15000);
  });

  // Cake candles: tap each flame to make a wish.
  const candles = [...document.querySelectorAll('.candle')];
  const cakeStatus = document.querySelector('#cakeStatus');
  candles.forEach((candle) => candle.addEventListener('click', () => {
    if (!candle.classList.contains('lit')) return;
    candle.classList.remove('lit');
    candle.setAttribute('aria-label', 'Candle blown out');
    const remaining = candles.filter((item) => item.classList.contains('lit')).length;
    if (remaining === 0) {
      cakeStatus.textContent = 'Wish made! May it come true, Rodela ♡';
      burstFlowers(window.innerWidth / 2, window.innerHeight * .65, 16);
    } else {
      cakeStatus.textContent = `${remaining} little ${remaining === 1 ? 'flame' : 'flames'} left — keep wishing!`;
    }
  }));

  // A small rotating deck of birthday notes.
  const notes = [
    'You make ordinary days feel a little more magical.',
    'The world got a little brighter the day you arrived.',
    'You deserve all the soft, sweet, beautiful things.',
    'Never forget: you are someone’s favourite kind of magic.',
    'Your smile is a tiny bit of sunshine that follows everyone home.',
    'Here’s to a year as lovely, kind, and wonderful as you are.'
  ];
  let noteIndex = -1;
  const fortuneButton = document.querySelector('#fortuneButton');
  const fortuneText = document.querySelector('#fortuneText');
  const fortunePaper = document.querySelector('#fortunePaper');
  const fortuneStatus = document.querySelector('#fortuneStatus');
  fortuneButton.addEventListener('click', () => {
    noteIndex = (noteIndex + 1) % notes.length;
    fortuneText.textContent = notes[noteIndex];
    fortunePaper.classList.remove('open');
    requestAnimationFrame(() => fortunePaper.classList.add('open'));
    fortuneStatus.textContent = 'Keep this one close today ♡';
    fortuneButton.innerHTML = 'Another little note <span>→</span>';
  });
})();
