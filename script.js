const timeEl = document.querySelector('.time');
const headingTop = document.getElementById('heading-top');
const headingBottom = document.getElementById('heading-bottom');
const greetingEl = document.getElementById('greeting');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Countdown (uses the visitor's local time) ===== */
function getNextChristmas() {
    const now = new Date();
    const xmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    if (now >= xmas) xmas.setFullYear(xmas.getFullYear() + 1);
    return xmas.getTime();
}

function getNextNewYear() {
    const now = new Date();
    const ny = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
    return ny.getTime();
}

function isChristmasMode() {
    return getNextChristmas() < getNextNewYear();
}

function formatTimeUnit(value) {
    return String(value).padStart(2, '0');
}

let countDownDate;

function startCountdown() {
    const xmasMode = isChristmasMode();
    document.body.dataset.mode = xmasMode ? 'christmas' : 'newyear';
    headingTop.textContent = 'ONLY';

    if (xmasMode) {
        countDownDate = getNextChristmas();
        headingBottom.textContent = 'UNTIL CHRISTMAS!';
        greetingEl.textContent = 'Preparing our hearts for the birth of our Savior.';
    } else {
        countDownDate = getNextNewYear();
        const year = new Date(countDownDate).getFullYear();
        headingBottom.textContent = `UNTIL NEW YEAR ${year}!`;
        greetingEl.textContent = 'Welcoming a new year of grace, hope and blessings.';
    }

    timeEl.style.display = '';
    let timer;

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = Math.max(countDownDate - now, 0);

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = days;
        document.getElementById('hours').textContent = formatTimeUnit(hours);
        document.getElementById('minutes').textContent = formatTimeUnit(minutes);
        document.getElementById('seconds').textContent = formatTimeUnit(seconds);

        if (distance <= 0) {
            if (timer) clearInterval(timer);
            timeEl.style.display = 'none';
            headingTop.textContent = xmasMode ? 'Merry' : 'Happy';
            headingBottom.textContent = xmasMode ? 'Christmas!' : 'New Year!';
            greetingEl.textContent = 'From our parish family to yours.';

            // Show the greeting for 5 minutes, then start the next countdown
            setTimeout(startCountdown, 5 * 60 * 1000);
            return false;
        }

        return true;
    }

    if (updateCountdown()) {
        timer = setInterval(updateCountdown, 1000);
    }
}

startCountdown();

/* ===== Glowing Christmas lights string along the top ===== */
(function () {
    const lightsContainer = document.querySelector('.lights');
    if (!lightsContainer) return;

    const palette = ['bulb-champagne', 'bulb-ruby', 'bulb-gold', 'bulb-emerald', 'bulb-amber'];
    let lastWidth = 0;

    function buildChristmasLights() {
        const width = window.innerWidth;
        if (width === lastWidth) return;
        lastWidth = width;

        const segmentWidth = width < 650 ? 115 : 150;
        const segments = Math.max(3, Math.ceil(width / segmentWidth));
        const actualSegmentWidth = width / segments;
        const startY = 2;
        const controlY = width < 650 ? 18 : 22;

        let pathData = `M 0 ${startY}`;
        for (let i = 0; i < segments; i++) {
            const x0 = i * actualSegmentWidth;
            const x1 = (i + 1) * actualSegmentWidth;
            const cx = (x0 + x1) / 2;
            pathData += ` Q ${cx.toFixed(1)} ${controlY} ${x1.toFixed(1)} ${startY}`;
        }

        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('class', 'lights-wire');
        svg.setAttribute('viewBox', `0 0 ${width} 26`);
        svg.setAttribute('preserveAspectRatio', 'none');

        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', pathData);
        svg.appendChild(path);

        const fragment = document.createDocumentFragment();
        fragment.appendChild(svg);

        const bulbPositions = [0.18, 0.5, 0.82];
        let bulbIndex = 0;

        for (let i = 0; i < segments; i++) {
            const x0 = i * actualSegmentWidth;
            bulbPositions.forEach((t) => {
                const x = x0 + actualSegmentWidth * t;
                // Quadratic Bezier Y along the scalloped wire
                const wireY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * controlY + t * t * startY;

                const bulb = document.createElement('span');
                bulb.className = `light-bulb ${palette[bulbIndex % palette.length]}`;
                bulb.style.left = `${x.toFixed(1)}px`;
                bulb.style.top = `${(wireY + 3).toFixed(1)}px`;
                bulb.style.setProperty('--twinkle-duration', `${(2.2 + (bulbIndex % 5) * 0.45).toFixed(2)}s`);
                bulb.style.setProperty('--twinkle-delay', `${(-((bulbIndex * 0.67) % 3.6)).toFixed(2)}s`);
                fragment.appendChild(bulb);
                bulbIndex++;
            });
        }

        lightsContainer.replaceChildren(fragment);
    }

    window.addEventListener('resize', buildChristmasLights);
    buildChristmasLights();
})();

/* ===== Gentle flickering glow on the cards ===== */
if (!reduceMotion) {
    const boxes = document.querySelectorAll('.text-time-box');
    setInterval(() => {
        boxes.forEach((box) => {
            box.style.setProperty('--glow-alpha', (0.2 + Math.random() * 0.42).toFixed(2));
        });
    }, 1100);
}

/* ===== Music button ===== */
const music = document.getElementById('music');
const musicButton = document.getElementById('music-toggle');

function updateMusicButton() {
    const playing = !music.paused;
    musicButton.textContent = playing ? '❚❚ Pause music' : '♪ Play music';
    musicButton.setAttribute('aria-pressed', String(playing));
}

musicButton.addEventListener('click', () => {
    if (music.paused) {
        music.play().catch(updateMusicButton);
    } else {
        music.pause();
    }
});

music.addEventListener('play', updateMusicButton);
music.addEventListener('pause', updateMusicButton);
updateMusicButton();

/* ===== Snow, golden lights, stars and fireworks ===== */
(function () {
    const canvas = document.getElementById('sky');
    const ctx = canvas.getContext('2d');
    let width, height, snow = [], lights = [], stars = [], sparks = [];
    let lastTime = 0, nextFirework = 2000;

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const oldWidth = width;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        // Only recreate particles when the width changes (not on mobile scroll)
        if (width !== oldWidth) {
            const small = width < 650;
            snow = Array.from({ length: small ? 45 : 100 }, () => ({
                x: rand(0, width), y: rand(0, height), r: rand(0.7, 2.6),
                speed: rand(18, 55), phase: rand(0, 6.3)
            }));
            lights = Array.from({ length: small ? 18 : 40 }, () => ({
                x: rand(0, width), y: rand(0, height), r: rand(1.1, 4.2),
                speed: rand(3, 12), phase: rand(0, 6.3)
            }));
            stars = Array.from({ length: small ? 22 : 45 }, () => ({
                x: rand(0, width), y: rand(0, height * 0.65), r: rand(0.6, 1.5),
                phase: rand(0, 6.3)
            }));
        }
        if (reduceMotion) draw(0, 0);
    }

    function dot(x, y, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    function glowLight(x, y, r, alpha) {
        const outerRadius = r * 4.5;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, outerRadius);
        grad.addColorStop(0, `rgba(255, 248, 214, ${Math.min(alpha + 0.3, 0.9)})`);
        grad.addColorStop(0.35, `rgba(247, 231, 161, ${alpha * 0.45})`);
        grad.addColorStop(0.7, `rgba(212, 175, 55, ${alpha * 0.14})`);
        grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
        dot(x, y, outerRadius, grad);
    }

    function firework() {
        const x = rand(width * 0.1, width * 0.9);
        const y = rand(height * 0.1, height * 0.4);
        for (let i = 0; i < 28; i++) {
            const angle = (Math.PI * 2 * i) / 28;
            const speed = rand(40, 90);
            sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1 });
        }
    }

    function draw(time, dt) {
        ctx.clearRect(0, 0, width, height);

        stars.forEach((s) => {
            const alpha = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(time / 1100 + s.phase));
            dot(s.x, s.y, s.r, `rgba(255, 246, 207, ${alpha})`);
        });

        lights.forEach((p) => {
            p.y -= p.speed * dt;
            if (p.y < -16) p.y = height + 16;
            const alpha = 0.28 + 0.22 * Math.sin(time / 900 + p.phase);
            glowLight(p.x, p.y, p.r, alpha);
        });

        snow.forEach((p) => {
            p.y += p.speed * dt;
            p.x += Math.sin(time / 1400 + p.phase) * 12 * dt;
            if (p.y > height + 5) { p.y = -5; p.x = rand(0, width); }
            dot(p.x, p.y, p.r, 'rgba(255, 255, 255, 0.6)');
        });

        sparks = sparks.filter((s) => s.life > 0);
        sparks.forEach((s) => {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 25 * dt;
            s.life -= 0.6 * dt;
            dot(s.x, s.y, 1.5, `rgba(247, 231, 161, ${Math.max(s.life, 0) * 0.8})`);
        });
    }

    function animate(time) {
        const dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;

        if (time > nextFirework) {
            firework();
            // Fireworks are more frequent during the New Year countdown
            const gap = document.body.dataset.mode === 'newyear' ? 2200 : 7000;
            nextFirework = time + gap + rand(0, 1500);
        }

        draw(time, dt);
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    if (!reduceMotion) requestAnimationFrame(animate);
})();
