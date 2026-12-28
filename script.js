const envelope = document.querySelector('#envelope');
const letter = envelope.querySelector('.letter');
const letterWrap = document.querySelector('.letter-wrap');
const openButton = document.querySelector('#openButton');
const fireworksCanvas = document.querySelector('#fireworks');
const fireworksContext = fireworksCanvas.getContext('2d');
const wishPopup = document.querySelector('#wishPopup');
const typewriterBlocks = [...document.querySelectorAll('.letter .typewriter')].map(element => {
  const text = element.textContent.trim();
  element.setAttribute('aria-label', text);
  return { element, characters: Array.from(text) };
});
let typingTimer = null;
let typingRun = 0;
let wishTimer = null;
let letterFullyOpen = false;

function updateLetterSpacing() {
  if (!letterFullyOpen) return;
  const overflow = letter.getBoundingClientRect().bottom - letterWrap.getBoundingClientRect().bottom;
  letterWrap.style.marginBottom = `${Math.max(24, overflow + 24)}px`;
}

const letterSizeObserver = new ResizeObserver(updateLetterSpacing);
letterSizeObserver.observe(letter);

function cancelTypewriter() {
  typingRun += 1;
  if (typingTimer !== null) clearTimeout(typingTimer);
  typingTimer = null;
  typewriterBlocks.forEach(({ element }) => element.classList.remove('typing'));
}

function startTypewriter() {
  cancelTypewriter();
  typewriterBlocks.forEach(({ element }) => { element.textContent = ''; });
  const thisRun = typingRun;
  let blockIndex = 0;

  function typeNextBlock() {
    if (thisRun !== typingRun || blockIndex >= typewriterBlocks.length) return;
    const { element, characters } = typewriterBlocks[blockIndex];
    let characterIndex = 0;
    element.textContent = '';
    element.classList.add('typing');

    function typeCharacter() {
      if (thisRun !== typingRun) return;
      element.textContent += characters[characterIndex];
      characterIndex += 1;
      if (characterIndex < characters.length) {
        typingTimer = setTimeout(typeCharacter, 22);
      } else {
        element.classList.remove('typing');
        blockIndex += 1;
        typingTimer = setTimeout(typeNextBlock, 300);
      }
    }

    typeCharacter();
  }

  typeNextBlock();
}

function showWish(text) {
  if (wishTimer !== null) clearTimeout(wishTimer);
  wishPopup.textContent = text;
  wishPopup.hidden = false;
  requestAnimationFrame(() => wishPopup.classList.add('show'));
  wishTimer = setTimeout(() => {
    wishPopup.classList.remove('show');
    wishTimer = setTimeout(() => {
      wishPopup.hidden = true;
      wishTimer = null;
    }, 250);
  }, 3200);
}

function releaseConfetti() {
  const colors = ['#e7bd76', '#f4e2b9', '#d5757d', '#a797d2', '#fffaf0'];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty('--duration', `${2.2 + Math.random() * 2.4}s`);
    piece.style.setProperty('--drift', `${(Math.random() - .5) * 180}px`);
    document.body.append(piece);
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
  }
}

let fireworksParticles = [];
let fireworksRunning = false;

function resizeFireworks() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  fireworksCanvas.width = Math.round(window.innerWidth * pixelRatio);
  fireworksCanvas.height = Math.round(window.innerHeight * pixelRatio);
  fireworksContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function launchFirework(x, y) {
  const colors = ['#f7d58c', '#fff2c8', '#e98b91', '#bca9ed', '#8de0d1'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 60; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 4.2;
    const life = 45 + Math.random() * 30;
    fireworksParticles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, maxLife: life, size: 1.4 + Math.random() * 1.8, color });
  }
}

function drawFireworks() {
  fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  fireworksParticles = fireworksParticles.filter(particle => particle.life > 0);
  for (const particle of fireworksParticles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vx *= .985;
    particle.vy = particle.vy * .985 + .045;
    particle.life -= 1;
    fireworksContext.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    fireworksContext.fillStyle = particle.color;
    fireworksContext.shadowBlur = 12;
    fireworksContext.shadowColor = particle.color;
    fireworksContext.beginPath();
    fireworksContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    fireworksContext.fill();
  }
  fireworksContext.globalAlpha = 1;
  fireworksContext.shadowBlur = 0;
  if (fireworksParticles.length) requestAnimationFrame(drawFireworks);
  else {
    fireworksRunning = false;
    fireworksContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function launchFireworks() {
  resizeFireworks();
  const width = window.innerWidth;
  const height = window.innerHeight;
  launchFirework(width * (.26 + Math.random() * .13), height * (.22 + Math.random() * .2));
  setTimeout(() => launchFirework(width * (.62 + Math.random() * .12), height * (.2 + Math.random() * .2)), 260);
  setTimeout(() => launchFirework(width * (.42 + Math.random() * .16), height * (.16 + Math.random() * .18)), 520);
  if (!fireworksRunning) {
    fireworksRunning = true;
    requestAnimationFrame(drawFireworks);
  }
}

function celebrate() {
  releaseConfetti();
  launchFireworks();
}

resizeFireworks();
window.addEventListener('resize', resizeFireworks);

openButton.addEventListener('click', () => {
  const isOpen = envelope.classList.toggle('open');
  envelope.querySelector('.letter').setAttribute('aria-hidden', String(!isOpen));
  openButton.innerHTML = isOpen ? '<span>✦</span> Cerrar mi carta' : '<span>✉</span> Abrir mi carta';
  if (isOpen) {
    letterFullyOpen = false;
    typewriterBlocks.forEach(({ element }) => { element.textContent = ''; });
    typingTimer = setTimeout(startTypewriter, 450);
  } else cancelTypewriter();
});

letter.addEventListener('transitionend', event => {
  if (event.propertyName !== 'transform') return;
  if (envelope.classList.contains('open')) {
    letterFullyOpen = true;
    updateLetterSpacing();
    celebrate();
  } else {
    letterFullyOpen = false;
    letterWrap.style.marginBottom = '';
  }
});

const starButtons = [...document.querySelectorAll('.star[data-wish]')];
const starSizes = starButtons.map((_, index) => [9, 12, 14, 17][index % 4]);
for (let index = starSizes.length - 1; index > 0; index--) {
  const randomIndex = Math.floor(Math.random() * (index + 1));
  [starSizes[index], starSizes[randomIndex]] = [starSizes[randomIndex], starSizes[index]];
}

starButtons.forEach((star, index) => {
  star.style.setProperty('--star-size', `${starSizes[index]}px`);
  star.addEventListener('click', () => showWish(star.dataset.wish));
});
