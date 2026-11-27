document.addEventListener('DOMContentLoaded', () => {
    initNetworkCanvas();
    initCountdown();
    initPostcardStudio();
    initWishWall();
    initScrollReveal();
    initBackToTop();
});

/* ==================== 0. NOTIFICAÇÃO TOAST ==================== */
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3400);
}

/* ==================== 1. SOM FESTIVO OPCIONAL ==================== */
let soundEnabled = false;
const bellAudio = new Audio('img/sinos-natal.wav');
bellAudio.loop = true;
bellAudio.volume = 0.45;

const soundToggleBtn = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');

if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundIcon) {
            soundIcon.textContent = soundEnabled ? '🔔' : '🔇';
        }
        if (soundEnabled) {
            bellAudio.currentTime = 0;
            bellAudio.play().catch(() => {});
            showToast('🔔 Sinos de Natal ativados!');
        } else {
            bellAudio.pause();
            bellAudio.currentTime = 0;
            showToast('🔇 Sinos de Natal pausados.');
        }
    });
}

function playChime() {
    // Mantida por compatibilidade com o restante do código
}

/* ==================== 2. REDE DE ÁTOMOS/NÓS + NEVE NATALINA ==================== */
function initNetworkCanvas() {
    const canvas = document.getElementById('network-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let snowFlakes = [];
    let pulses = [];

    const nodeCount = window.innerWidth < 768 ? 50 : 92;
    const snowCount = window.innerWidth < 768 ? 24 : 45;
    const pointer = { x: null, y: null, radius: 220 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
        pointer.x = null;
        pointer.y = null;
    });
    resize();

    const nodeColors = [
        { core: '#fef9c3', glow: 'rgba(250, 204, 21, 0.9)', line: '253, 224, 71' },    // Ouro Natalino
        { core: '#ffe4e6', glow: 'rgba(244, 63, 94, 0.85)', line: '251, 113, 133' },   // Rubi Natalino
        { core: '#d1fae5', glow: 'rgba(16, 185, 129, 0.85)', line: '52, 211, 153' },   // Verde Pinheiro
        { core: '#e0f2fe', glow: 'rgba(56, 189, 248, 0.9)', line: '103, 232, 249' }    // Ciano Rede Tech
    ];

    class Node {
        constructor() {
            this.depth = Math.random() * 0.75 + 0.4;
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.75 * this.depth;
            this.vy = (Math.random() - 0.5) * 0.75 * this.depth;
            this.baseRadius = (Math.random() * 2.4 + 2) * this.depth;
            this.phase = Math.random() * Math.PI * 2;
            this.palette = nodeColors[Math.floor(Math.random() * nodeColors.length)];
        }

        update(time) {
            this.x += this.vx;
            this.y += this.vy;

            if (pointer.x !== null && pointer.y !== null) {
                const dx = pointer.x - this.x;
                const dy = pointer.y - this.y;
                const dist = Math.hypot(dx, dy);
                if (dist < pointer.radius && dist > 1) {
                    const pull = ((pointer.radius - dist) / pointer.radius) * 1.15 * this.depth;
                    this.x += (dx / dist) * pull;
                    this.y += (dy / dist) * pull;
                }
            }

            if (this.x < -30) this.x = canvas.width + 30;
            if (this.x > canvas.width + 30) this.x = -30;
            if (this.y < -30) this.y = canvas.height + 30;
            if (this.y > canvas.height + 30) this.y = -30;

            this.pulseRadius = this.baseRadius + Math.sin(time * 0.0035 + this.phase) * 0.85;
        }

        draw() {
            ctx.save();
            ctx.shadowBlur = 16 * this.depth;
            ctx.shadowColor = this.palette.glow;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.pulseRadius, 0, Math.PI * 2);
            ctx.fillStyle = this.palette.core;
            ctx.fill();
            ctx.restore();
        }
    }

    class SnowFlake {
        constructor() {
            this.reset(true);
        }

        reset(randomY = false) {
            this.x = Math.random() * canvas.width;
            this.y = randomY ? Math.random() * canvas.height : -12;
            this.radius = Math.random() * 2.4 + 1.1;
            this.vy = Math.random() * 0.55 + 0.35;
            this.vx = (Math.random() - 0.5) * 0.35;
            this.swayPhase = Math.random() * Math.PI * 2;
            this.alpha = Math.random() * 0.45 + 0.25;
        }

        update(time) {
            this.y += this.vy;
            this.x += this.vx + Math.sin(time * 0.0015 + this.swayPhase) * 0.25;

            if (this.y > canvas.height + 15) {
                this.reset(false);
            }
            if (this.x < -15) this.x = canvas.width + 15;
            if (this.x > canvas.width + 15) this.x = -15;
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 251, 235, ${this.alpha})`;
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < nodeCount; i++) {
        nodes.push(new Node());
    }
    for (let s = 0; s < snowCount; s++) {
        snowFlakes.push(new SnowFlake());
    }

    function spawnPulse(a, b) {
        if (pulses.length > 34) return;
        pulses.push({
            ax: a.x,
            ay: a.y,
            bx: b.x,
            by: b.y,
            progress: 0,
            speed: 0.025 + Math.random() * 0.02,
            color: a.palette.line
        });
    }

    function animate(time = 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let s = 0; s < snowFlakes.length; s++) {
            snowFlakes[s].update(time);
            snowFlakes[s].draw();
        }

        for (let i = 0; i < nodes.length; i++) {
            nodes[i].update(time);
        }

        const maxDist = window.innerWidth < 768 ? 150 : 195;
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < maxDist) {
                    const strength = 1 - dist / maxDist;
                    const nearPointer =
                        pointer.x !== null &&
                        (Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y) < pointer.radius ||
                            Math.hypot(nodes[j].x - pointer.x, nodes[j].y - pointer.y) < pointer.radius);

                    const alpha = (nearPointer ? 0.62 : 0.34) * strength;
                    const lineRgb = nearPointer ? '253, 224, 71' : nodes[i].palette.line;

                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
                    ctx.lineWidth = (nearPointer ? 2 : 1.3) * Math.min(nodes[i].depth, nodes[j].depth);
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();

                    if (nearPointer && Math.random() < 0.012) {
                        spawnPulse(nodes[i], nodes[j]);
                    }
                }
            }
        }

        for (let p = pulses.length - 1; p >= 0; p--) {
            const pulse = pulses[p];
            pulse.progress += pulse.speed;
            if (pulse.progress >= 1) {
                pulses.splice(p, 1);
                continue;
            }
            const px = pulse.ax + (pulse.bx - pulse.ax) * pulse.progress;
            const py = pulse.ay + (pulse.by - pulse.ay) * pulse.progress;

            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 14;
            ctx.shadowColor = `rgba(${pulse.color}, 0.95)`;
            ctx.fill();
            ctx.restore();
        }

        for (let i = 0; i < nodes.length; i++) {
            nodes[i].draw();
        }

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

/* ==================== 3. CONTADOR REGRESSIVO PARA 2027 ==================== */
function initCountdown() {
    const targetDate = new Date('2027-01-01T00:00:00').getTime();

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    function updateTimer() {
        const now = new Date().getTime();
        const diff = targetDate - now;

        if (diff <= 0) {
            daysEl.textContent = '20';
            hoursEl.textContent = '27';
            minutesEl.textContent = '✨';
            secondsEl.textContent = '🎄';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}

/* ==================== 4. GERADOR DE CARTÃO POSTAL ==================== */
function initPostcardStudio() {
    const canvas = document.getElementById('postcard-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const nameInput = document.getElementById('card-name');
    const themeSelect = document.getElementById('card-theme');
    const vibeSelect = document.getElementById('card-vibe');
    const downloadBtn = document.getElementById('download-card-btn');
    if (!nameInput || !themeSelect || !vibeSelect || !downloadBtn) return;

    const messages = {
        natal: 'Feliz Natal! Que nunca falte abraço, luz e união em Heliópolis.',
        futuro: 'Neste Natal, que nossa rede conecte corações e ilumine novos caminhos!',
        conquista: 'Que a paz do Natal renove a esperança e traga boas notícias!',
        anonovo: 'Que 2027 chegue com novos projetos, saúde e muita conexão para todos!'
    };

    function drawStar(cx, cy, spikes, outerRadius, innerRadius, fillStyle, glowColor = null) {
        let rot = (Math.PI / 2) * 3;
        const step = Math.PI / spikes;

        ctx.save();
        if (glowColor) {
            ctx.shadowBlur = 14;
            ctx.shadowColor = glowColor;
        }
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
            rot += step;
            ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
            rot += step;
        }

        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.restore();
    }

    function drawPineTree(cx, baseY, scale, fillGrad, hasStar = false) {
        ctx.save();
        ctx.translate(cx, baseY);
        ctx.scale(scale, scale);

        ctx.fillStyle = '#5c3317';
        ctx.fillRect(-7, -14, 14, 16);

        const tiers = [
            { topY: -96, baseY: -54, halfW: 34 },
            { topY: -72, baseY: -32, halfW: 44 },
            { topY: -48, baseY: -12, halfW: 54 }
        ];

        tiers.forEach((t) => {
            ctx.beginPath();
            ctx.moveTo(0, t.topY);
            ctx.lineTo(t.halfW, t.baseY);
            ctx.lineTo(-t.halfW, t.baseY);
            ctx.closePath();
            ctx.fillStyle = fillGrad;
            ctx.fill();
        });

        if (hasStar) {
            drawStar(0, -106, 5, 10, 4.2, '#fde68a');
        }

        ctx.restore();
    }

    function drawSnowflakes(color) {
        const flakes = [
            { x: 64, y: 126, r: 3, alpha: 0.55 },
            { x: 474, y: 120, r: 2.8, alpha: 0.5 },
            { x: 78, y: 360, r: 2.5, alpha: 0.45 },
            { x: 462, y: 365, r: 3.2, alpha: 0.5 }
        ];

        flakes.forEach((f) => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.globalAlpha = f.alpha;
            ctx.fill();
            ctx.restore();
        });
    }

    function drawCircuitTrace(points, strokeColor, startColor, endColor, lineWidth = 1.8) {
        ctx.save();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        const start = points[0];
        const end = points[points.length - 1];

        ctx.beginPath();
        ctx.arc(start.x, start.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = startColor;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(end.x, end.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = endColor;
        ctx.fill();
        ctx.restore();
    }

    function drawTechDecor(w, h) {
        ctx.save();

        ctx.fillStyle = 'rgba(103, 232, 249, 0.14)';
        for (let gx = 56; gx <= w - 56; gx += 28) {
            for (let gy = 56; gy <= h - 56; gy += 28) {
                ctx.beginPath();
                ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const glow = ctx.createRadialGradient(w / 2, 385, 8, w / 2, 385, 160);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        drawCircuitTrace(
            [
                { x: 44, y: 150 },
                { x: 76, y: 150 },
                { x: 96, y: 170 },
                { x: 96, y: 270 },
                { x: 74, y: 292 },
                { x: 74, y: 390 }
            ],
            'rgba(103, 232, 249, 0.42)',
            '#67e8f9',
            '#fde68a',
            1.8
        );

        drawCircuitTrace(
            [
                { x: 44, y: 215 },
                { x: 64, y: 215 },
                { x: 76, y: 227 },
                { x: 118, y: 227 }
            ],
            'rgba(253, 230, 138, 0.34)',
            '#fde68a',
            '#67e8f9',
            1.5
        );

        drawCircuitTrace(
            [
                { x: w - 44, y: 150 },
                { x: w - 76, y: 150 },
                { x: w - 96, y: 170 },
                { x: w - 96, y: 270 },
                { x: w - 74, y: 292 },
                { x: w - 74, y: 390 }
            ],
            'rgba(103, 232, 249, 0.42)',
            '#67e8f9',
            '#fde68a',
            1.8
        );

        drawCircuitTrace(
            [
                { x: w - 44, y: 215 },
                { x: w - 64, y: 215 },
                { x: w - 76, y: 227 },
                { x: w - 118, y: 227 }
            ],
            'rgba(253, 230, 138, 0.34)',
            '#fde68a',
            '#67e8f9',
            1.5
        );

        const treeX = w / 2;
        const treeTopY = 338;
        const levels = [
            { y: treeTopY + 26, halfW: 26 },
            { y: treeTopY + 54, halfW: 46 },
            { y: treeTopY + 84, halfW: 68 }
        ];

        ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(treeX - 7, treeTopY + 84, 14, 18);

        ctx.strokeStyle = 'rgba(103, 232, 249, 0.58)';
        ctx.lineWidth = 1.6;

        levels.forEach((lvl) => {
            ctx.beginPath();
            ctx.moveTo(treeX - lvl.halfW, lvl.y);
            ctx.lineTo(treeX, treeTopY);
            ctx.lineTo(treeX + lvl.halfW, lvl.y);
            ctx.lineTo(treeX - lvl.halfW, lvl.y);
            ctx.stroke();

            [
                { x: treeX - lvl.halfW, y: lvl.y, c: '#fde68a' },
                { x: treeX, y: lvl.y, c: '#67e8f9' },
                { x: treeX + lvl.halfW, y: lvl.y, c: '#fde68a' }
            ].forEach((n) => {
                ctx.beginPath();
                ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
                ctx.fillStyle = n.c;
                ctx.fill();
            });
        });

        drawStar(treeX, treeTopY - 12, 4, 11, 4.2, '#fde68a', 'rgba(253, 230, 138, 0.8)');

        ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(42, 60); ctx.lineTo(42, 42); ctx.lineTo(60, 42); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w - 60, 42); ctx.lineTo(w - 42, 42); ctx.lineTo(w - 42, 60); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(42, h - 60); ctx.lineTo(42, h - 42); ctx.lineTo(60, h - 42); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w - 60, h - 42); ctx.lineTo(w - 42, h - 42); ctx.lineTo(w - 42, h - 60); ctx.stroke();

        ctx.restore();
    }

    function drawFireworkBurst(cx, cy, radius, rays, color, sparkColor) {
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = color;

        for (let i = 0; i < rays; i++) {
            const angle = (Math.PI * 2 * i) / rays;
            const innerR = radius * 0.22;
            const outerR = i % 2 === 0 ? radius : radius * 0.74;

            const x1 = cx + Math.cos(angle) * innerR;
            const y1 = cy + Math.sin(angle) * innerR;
            const x2 = cx + Math.cos(angle) * outerR;
            const y2 = cy + Math.sin(angle) * outerR;

            ctx.strokeStyle = i % 2 === 0 ? color : sparkColor;
            ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(x2, y2, i % 2 === 0 ? 3.2 : 2.2, 0, Math.PI * 2);
            ctx.fillStyle = sparkColor;
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.restore();
    }

    function drawNewYearFireworks(w, h) {
        ctx.save();

        const glowTop = ctx.createRadialGradient(w * 0.25, 110, 10, w * 0.25, 110, 180);
        glowTop.addColorStop(0, 'rgba(250, 204, 21, 0.2)');
        glowTop.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = glowTop;
        ctx.fillRect(0, 0, w, h);

        const glowBottom = ctx.createRadialGradient(w * 0.75, h - 120, 10, w * 0.75, h - 120, 190);
        glowBottom.addColorStop(0, 'rgba(103, 232, 249, 0.2)');
        glowBottom.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.fillStyle = glowBottom;
        ctx.fillRect(0, 0, w, h);

        drawFireworkBurst(88, 126, 40, 16, '#fde68a', '#fef08a');
        drawFireworkBurst(452, 130, 44, 18, '#67e8f9', '#e0f2fe');
        drawFireworkBurst(84, 396, 48, 18, '#6ee7b7', '#fef08a');
        drawFireworkBurst(456, 392, 44, 16, '#fde68a', '#fda4af');
        drawFireworkBurst(270, 412, 36, 14, '#67e8f9', '#fde68a');

        const sparks = [
            { x: 145, y: 165, c: '#fde68a', r: 2.3 },
            { x: 396, y: 175, c: '#67e8f9', r: 2.3 },
            { x: 142, y: 345, c: '#fda4af', r: 2.2 },
            { x: 398, y: 340, c: '#6ee7b7', r: 2.4 },
            { x: 185, y: 455, c: '#fde68a', r: 2.1 },
            { x: 356, y: 452, c: '#67e8f9', r: 2.1 }
        ];

        sparks.forEach((sp) => {
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
            ctx.fillStyle = sp.c;
            ctx.fill();
        });

        ctx.restore();
    }

    function drawCard() {
        const w = canvas.width;
        const h = canvas.height;
        const mode = themeSelect.value;

        const grad = ctx.createLinearGradient(0, 0, w, h);
        if (mode === 'natal') {
            grad.addColorStop(0, '#4c0d20');
            grad.addColorStop(0.55, '#231022');
            grad.addColorStop(1, '#0a2b1f');
        } else if (mode === 'anonovo') {
            grad.addColorStop(0, '#120b29');
            grad.addColorStop(0.52, '#1b143b');
            grad.addColorStop(1, '#081f2c');
        } else {
            grad.addColorStop(0, '#071222');
            grad.addColorStop(0.55, '#0d1e34');
            grad.addColorStop(1, '#072026');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle =
            mode === 'natal'
                ? 'rgba(253, 230, 138, 0.62)'
                : mode === 'anonovo'
                    ? 'rgba(253, 230, 138, 0.58)'
                    : 'rgba(103, 232, 249, 0.42)';
        ctx.lineWidth = 3;
        ctx.strokeRect(22, 22, w - 44, h - 44);

        ctx.strokeStyle = 'rgba(253, 230, 138, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(32, 32, w - 64, h - 64);

        if (mode === 'natal') {
            drawSnowflakes('#fffbeb');
            drawPineTree(92, 496, 0.85, '#15803d', true);
            drawPineTree(448, 496, 0.85, '#166534', true);
        } else if (mode === 'anonovo') {
            drawNewYearFireworks(w, h);
        } else {
            drawTechDecor(w, h);
        }

        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CEU HELIÓPOLIS × AVANÇATECH', w / 2, 72);

        ctx.fillStyle = mode === 'natal' ? '#6ee7b7' : '#67e8f9';
        ctx.font = mode === 'futuro' ? '600 12px monospace' : '700 13px "Inter", sans-serif';
        ctx.fillText(
            mode === 'natal'
                ? 'NATAL • RUMO A 2027'
                : mode === 'anonovo'
                    ? 'VIRADA DE ANO • CELEBRANDO 2027'
                    : '// NATAL.2027 • REDE CONECTADA',
            w / 2,
            98
        );

        ctx.fillStyle = mode === 'natal' ? '#fef08a' : mode === 'anonovo' ? '#fde68a' : '#fffbeb';
        ctx.font = '800 46px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(mode === 'anonovo' ? 'FELIZ 2027' : 'FELIZ NATAL', w / 2, 160);

        ctx.fillStyle = '#fffbeb';
        ctx.font = '600 19px "Inter", sans-serif';
        const quote = `"${messages[vibeSelect.value]}"`;
        wrapText(ctx, quote, w / 2, 218, w - 120, 29);

        const person = nameInput.value.trim() || 'Família Heliópolis';
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
        const prefix = mode === 'natal' ? '🎄' : mode === 'anonovo' ? '🎆' : '⚡';
        ctx.fillText(`${prefix} ${person}`, w / 2, 476);

        ctx.fillStyle = '#e7ddd0';
        ctx.font = '500 13px "Inter", sans-serif';
        ctx.fillText(
            mode === 'anonovo' ? 'Novo Ciclo, Conexão & Conquistas em 2027' : 'Afeto, União & Luz para 2027',
            w / 2,
            504
        );
    }

    function wrapText(context, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = context.measureText(testLine);
            if (metrics.width > maxWidth && n > 0) {
                context.fillText(line.trim(), x, y);
                line = words[n] + ' ';
                y += lineHeight;
            } else {
                line = testLine;
            }
        }
        context.fillText(line.trim(), x, y);
    }

    nameInput.addEventListener('input', drawCard);
    vibeSelect.addEventListener('change', drawCard);
    themeSelect.addEventListener('change', () => {
        if (themeSelect.value === 'anonovo' && vibeSelect.value !== 'anonovo') {
            vibeSelect.value = 'anonovo';
        }
        drawCard();
    });

    downloadBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download =
            themeSelect.value === 'anonovo'
                ? 'cartao-ano-novo-2027-ceu-heliopolis-avancatech.png'
                : 'cartao-natal-ceu-heliopolis-avancatech.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        playChime();
        showToast('🎁 Cartão baixado com sucesso!');
    });

    drawCard();
}

/* ==================== 5. MURAL DE DESEJOS INTERATIVO ==================== */
function initWishWall() {
    const STORAGE_KEY = 'heliopolis_avancatech_wishes_2027_v3';

    const defaultWishes = [
        {
            name: 'Família CEU Heliópolis',
            tag: 'Feliz Natal',
            message: 'Que a mesa de Natal seja farta de paz, saúde e abraços apertados para todas as famílias de Heliópolis!'
        },
        {
            name: 'Turma AvançaTech',
            tag: 'Desejo 2027',
            message: 'Que em 2027 cada pessoa conectada à nossa rede realize novos projetos e conquiste grandes sonhos.'
        },
        {
            name: 'Viviane Nerlich',
            tag: 'Gratidão',
            message: 'Gratidão por cada troca, cada sorriso e cada aprendizado compartilhado ao longo deste ano!'
        }
    ];

    function loadWishes() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved) && saved.length ? saved : defaultWishes;
        } catch (e) {
            return defaultWishes;
        }
    }

    function saveWishes(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) { }
    }

    let wishes = loadWishes();

    const form = document.getElementById('wish-form');
    const nameInput = document.getElementById('wish-name');
    const tagSelect = document.getElementById('wish-tag');
    const msgInput = document.getElementById('wish-message');
    const charCount = document.getElementById('char-count');
    const wishesGrid = document.getElementById('wishes-grid');
    const wishTotal = document.getElementById('wish-total');
    if (!form || !nameInput || !tagSelect || !msgInput || !charCount || !wishesGrid || !wishTotal) return;

    msgInput.addEventListener('input', () => {
        charCount.textContent = msgInput.value.length;
    });

    function renderWishes() {
        wishesGrid.innerHTML = '';
        wishTotal.textContent = wishes.length;

        wishes.forEach((wish) => {
            const card = document.createElement('article');
            const isDesejo = wish.tag === 'Desejo 2027';
            card.className = `wish-item ${isDesejo ? 'tag-tech' : ''}`;

            const top = document.createElement('div');
            top.className = 'wish-item-top';

            const author = document.createElement('span');
            author.className = 'wish-author';
            author.textContent = wish.name;

            const badge = document.createElement('span');
            badge.className = 'wish-badge';
            badge.textContent = wish.tag;

            const text = document.createElement('p');
            text.className = 'wish-text';
            text.textContent = wish.message;

            top.append(author, badge);
            card.append(top, text);
            wishesGrid.appendChild(card);
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const newWish = {
            name: nameInput.value.trim(),
            tag: tagSelect.value,
            message: msgInput.value.trim()
        };

        if (!newWish.name || !newWish.message) return;

        wishes.unshift(newWish);
        saveWishes(wishes);

        renderWishes();
        playChime();
        showToast('🎄 Sua luz foi acesa no Mural de Natal!');

        form.reset();
        charCount.textContent = '0';
    });

    renderWishes();
}

/* ==================== 6. REVEAL SUAVE NO SCROLL ==================== */
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('active'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
}

/* ==================== 7. BOTÃO VOLTAR AO TOPO ==================== */
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    function toggleVisibility() {
        if (window.scrollY > 360) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}