// Game constants and variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set fixed canvas size for consistent game logic
canvas.width = 480;
canvas.height = 640;

// Game state
let frames = 0;
const DEGREE = Math.PI / 180;

// Game control
const state = {
    current: 0,
    getReady: 0,
    game: 1,
    over: 2
}

// Start button (for restart)
const startBtn = {
    x: 120,
    y: 263,
    w: 83,
    h: 29
}

// Particle System
class Particle {
    constructor(x, y, color, velocity) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocity = velocity || {
            x: (Math.random() - 0.5) * 4,
            y: (Math.random() - 0.5) * 4
        };
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.size = Math.random() * 3 + 2;
    }

    update() {
        this.velocity.x *= 0.98;
        this.velocity.y *= 0.98;
        this.velocity.y += 0.1; // gravity
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.alpha <= 0;
    }
}

const particles = {
    list: [],

    add(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            this.list.push(new Particle(x, y, color));
        }
    },

    addTrail(x, y) {
        if (frames % 3 === 0) {
            this.list.push(new Particle(x, y, '#FFD700', {
                x: (Math.random() - 0.5) * 2,
                y: (Math.random() - 0.5) * 2
            }));
        }
    },

    update() {
        for (let i = this.list.length - 1; i >= 0; i--) {
            this.list[i].update();
            if (this.list[i].isDead()) {
                this.list.splice(i, 1);
            }
        }
    },

    draw() {
        this.list.forEach(particle => particle.draw());
    },

    reset() {
        this.list = [];
    }
}

// Control the game
document.addEventListener('click', function (evt) {
    switch (state.current) {
        case state.getReady:
            state.current = state.game;
            particles.add(canvas.width / 2, canvas.height / 2, 20, '#4facfe');
            break;
        case state.game:
            bird.flap();
            particles.add(bird.x, bird.y, 5, '#FFD700');
            break;
        case state.over:
            let rect = canvas.getBoundingClientRect();
            // Calculate scale factors
            let scaleX = canvas.width / rect.width;
            let scaleY = canvas.height / rect.height;

            let clickX = (evt.clientX - rect.left) * scaleX;
            let clickY = (evt.clientY - rect.top) * scaleY;

            // Check if start button clicked (expanded area for easier clicking)
            if (clickY >= 340 && clickY <= 385) {
                resetGame();
                state.current = state.getReady;
                particles.add(canvas.width / 2, canvas.height / 2, 30, '#00f2fe');
            }
            break;
    }
});

document.addEventListener('keydown', function (evt) {
    if (evt.code === 'Space') {
        switch (state.current) {
            case state.getReady:
                state.current = state.game;
                particles.add(canvas.width / 2, canvas.height / 2, 20, '#4facfe');
                break;
            case state.game:
                bird.flap();
                particles.add(bird.x, bird.y, 5, '#FFD700');
                break;
            case state.over:
                resetGame();
                state.current = state.getReady;
                particles.add(canvas.width / 2, canvas.height / 2, 30, '#00f2fe');
                break;
        }
    }
});

// Touch controls for mobile
canvas.addEventListener('touchstart', function (evt) {
    evt.preventDefault();
    switch (state.current) {
        case state.getReady:
            state.current = state.game;
            particles.add(canvas.width / 2, canvas.height / 2, 20, '#4facfe');
            break;
        case state.game:
            bird.flap();
            particles.add(bird.x, bird.y, 5, '#FFD700');
            break;
        case state.over:
            resetGame();
            state.current = state.getReady;
            particles.add(canvas.width / 2, canvas.height / 2, 30, '#00f2fe');
            break;
    }
}, { passive: false });

const bird = {
    x: 50,
    y: 150,
    w: 34,
    h: 26,
    radius: 12,
    gravity: 0.25,
    jump: 4.6,
    speed: 0,
    rotation: 0,
    wingAngle: 0,
    wingSpeed: 0.3,

    draw: function () {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Calculate rotation based on velocity
        let targetRotation = 0;
        if (this.speed < -2) {
            targetRotation = -25 * DEGREE;
        } else if (this.speed > 2) {
            targetRotation = 90 * DEGREE;
        } else {
            targetRotation = (this.speed * 15) * DEGREE;
        }
        this.rotation += (targetRotation - this.rotation) * 0.1;
        ctx.rotate(this.rotation);

        // Animate wing flapping
        if (state.current === state.game) {
            this.wingAngle += this.wingSpeed;
        }

        // Multi-layer glow effect
        ctx.shadowBlur = 30;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.9)';

        // Outer glow ring
        const outerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
        outerGlow.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
        outerGlow.addColorStop(0.5, 'rgba(255, 165, 0, 0.2)');
        outerGlow.addColorStop(1, 'rgba(255, 140, 0, 0)');
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.fill();

        // Main body shadow (for 3D depth)
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;

        // Bird body with multi-stop gradient for 3D effect
        const bodyGradient = ctx.createRadialGradient(-3, -3, 0, 0, 0, 18);
        bodyGradient.addColorStop(0, '#FFD700');
        bodyGradient.addColorStop(0.4, '#FFA500');
        bodyGradient.addColorStop(0.8, '#FF8C00');
        bodyGradient.addColorStop(1, '#FF4500');

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body border
        ctx.strokeStyle = "#8B4500";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Wing with detailed gradient and animation
        ctx.save();
        ctx.rotate(Math.sin(this.wingAngle) * 0.4);
        const wingGradient = ctx.createRadialGradient(-3, 3, 0, -3, 3, 10);
        wingGradient.addColorStop(0, '#FFFFFF');
        wingGradient.addColorStop(0.3, '#FFA500');
        wingGradient.addColorStop(1, '#FF6347');

        ctx.fillStyle = wingGradient;
        ctx.beginPath();
        ctx.ellipse(-2, 3, 10, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Wing feather details
        ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-6, 3);
        ctx.lineTo(4, 3);
        ctx.stroke();
        ctx.restore();

        // Tail feathers
        ctx.fillStyle = '#FF4500';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-18, -4);
        ctx.lineTo(-18, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Beak with gradient
        const beakGradient = ctx.createLinearGradient(10, 0, 20, 0);
        beakGradient.addColorStop(0, '#FF6347');
        beakGradient.addColorStop(1, '#FF0000');
        ctx.fillStyle = beakGradient;
        ctx.beginPath();
        ctx.moveTo(12, -2);
        ctx.lineTo(20, 0);
        ctx.lineTo(12, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Beak highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.beginPath();
        ctx.ellipse(14, -0.5, 2, 1, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eye background
        ctx.fillStyle = "#FFF";
        ctx.beginPath();
        ctx.arc(8, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.stroke();

        // Iris
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(8, -4, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Pupil
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(9, -3, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Eye reflection (glossy effect)
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.beginPath();
        ctx.arc(7.5, -4, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.beginPath();
        ctx.arc(9.5, -2.5, 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrow for expression
        ctx.strokeStyle = '#B8860B';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(5, -6);
        ctx.lineTo(11, -6.5);
        ctx.stroke();

        // Cheek blush for cuteness
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath();
        ctx.ellipse(3, 2, 3, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
    },

    flap: function () {
        this.speed = -this.jump;
    },

    update: function () {
        if (state.current == state.getReady) {
            this.y = 150;
            // Add idle floating animation
            this.y += Math.sin(frames * 0.05) * 0.5;
        } else {
            this.speed += this.gravity;
            this.y += this.speed;

            // Add trail particles when flying
            if (state.current === state.game) {
                particles.addTrail(this.x - 10, this.y);
            }

            if (this.y + this.h / 2 >= canvas.height - 50) {
                this.y = canvas.height - 50 - this.h / 2;
                if (state.current == state.game) {
                    state.current = state.over;
                    particles.add(this.x, this.y, 50, '#f5576c');
                }
            }
        }
    },

    reset: function () {
        this.speed = 0;
        this.rotation = 0;
        this.y = 150;
        this.wingAngle = 0;
    }
}

const pipes = {
    position: [],
    w: 53,
    h: 400,
    gap: 100,
    dx: 2,

    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let topY = p.y;
            let bottomY = p.y + this.h + this.gap;

            // Create gradient for pipes
            const pipeGradient = ctx.createLinearGradient(p.x, 0, p.x + this.w, 0);
            pipeGradient.addColorStop(0, '#2ecc71');
            pipeGradient.addColorStop(0.5, '#27ae60');
            pipeGradient.addColorStop(1, '#229954');

            // Top Pipe with glow
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'rgba(46, 204, 113, 0.5)';
            ctx.fillStyle = pipeGradient;
            ctx.fillRect(p.x, topY, this.w, this.h);

            // Pipe border
            ctx.strokeStyle = "#1e8449";
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, topY, this.w, this.h);

            // Pipe cap (top)
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(p.x - 3, topY + this.h - 20, this.w + 6, 20);
            ctx.strokeRect(p.x - 3, topY + this.h - 20, this.w + 6, 20);

            // Bottom Pipe with glow
            ctx.fillStyle = pipeGradient;
            ctx.fillRect(p.x, bottomY, this.w, this.h);
            ctx.strokeRect(p.x, bottomY, this.w, this.h);

            // Pipe cap (bottom)
            ctx.fillStyle = '#27ae60';
            ctx.fillRect(p.x - 3, bottomY, this.w + 6, 20);
            ctx.strokeRect(p.x - 3, bottomY, this.w + 6, 20);

            ctx.restore();
        }
    },

    update: function () {
        if (state.current !== state.game) return;

        // Add new pipe
        if (frames % 100 == 0) {
            this.position.push({
                x: canvas.width,
                y: -150 * (Math.random() + 1)
            });
        }

        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let bottomPipeY = p.y + this.h + this.gap;

            // Collision Detection
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w &&
                bird.y - bird.radius < p.y + this.h && bird.y + bird.radius > p.y) {
                state.current = state.over;
                particles.add(bird.x, bird.y, 50, '#f5576c');
            }
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w &&
                bird.y + bird.radius > bottomPipeY && bird.y - bird.radius < bottomPipeY + this.h) {
                state.current = state.over;
                particles.add(bird.x, bird.y, 50, '#f5576c');
            }

            // Move pipes
            p.x -= this.dx;

            // Remove pipes and add score
            if (p.x + this.w <= 0) {
                this.position.shift();
                score.value += 1;
                score.best = Math.max(score.value, score.best);
                localStorage.setItem("flappy_best", score.best);
                particles.add(canvas.width / 2, 50, 15, '#4facfe');
            }
        }
    },

    reset: function () {
        this.position = [];
    }
}

const score = {
    best: parseInt(localStorage.getItem("flappy_best")) || 0,
    value: 0,
    displayValue: 0,
    animationSpeed: 0.3,

    draw: function () {
        // Animate score counting
        if (this.displayValue < this.value) {
            this.displayValue += this.animationSpeed;
            if (this.displayValue > this.value) this.displayValue = this.value;
        }

        ctx.save();
        ctx.font = "bold 48px Poppins";
        ctx.textAlign = "center";

        if (state.current == state.game) {
            // Current score with glow
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
            ctx.fillStyle = "#FFF";
            ctx.fillText(Math.floor(this.displayValue), canvas.width / 2, 60);
            ctx.strokeStyle = "#667eea";
            ctx.lineWidth = 3;
            ctx.strokeText(Math.floor(this.displayValue), canvas.width / 2, 60);
        } else if (state.current == state.over) {
            // Game over score display
            this.drawGameOverScreen();
        }
        ctx.restore();
    },

    drawGameOverScreen: function () {
        // Glassmorphism background with enhanced blur
        ctx.save();
        ctx.fillStyle = "rgba(15, 12, 41, 0.92)";
        ctx.shadowBlur = 40;
        ctx.shadowColor = "rgba(102, 126, 234, 0.7)";

        const boxX = 30;
        const boxY = 100;
        const boxW = canvas.width - 60;
        const boxH = 280;

        // Rounded rectangle for glass effect
        this.roundRect(ctx, boxX, boxY, boxW, boxH, 25);
        ctx.fill();

        // Multi-layer border glow
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Inner glow
        ctx.strokeStyle = "rgba(102, 126, 234, 0.4)";
        ctx.lineWidth = 1;
        this.roundRect(ctx, boxX + 2, boxY + 2, boxW - 4, boxH - 4, 23);
        ctx.stroke();

        // Game Over Title with animated gradient
        const titleGradient = ctx.createLinearGradient(0, 140, canvas.width, 140);
        titleGradient.addColorStop(0, '#f093fb');
        titleGradient.addColorStop(0.5, '#f5576c');
        titleGradient.addColorStop(1, '#f093fb');

        ctx.font = "bold 42px Poppins";
        ctx.fillStyle = titleGradient;
        ctx.shadowBlur = 25;
        ctx.shadowColor = "#f5576c";
        ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
        ctx.lineWidth = 3;
        ctx.strokeText("GAME OVER", canvas.width / 2, 155);
        ctx.fillText("GAME OVER", canvas.width / 2, 155);

        // Divider line
        const dividerGradient = ctx.createLinearGradient(boxX + 40, 180, boxX + boxW - 40, 180);
        dividerGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        dividerGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
        dividerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = dividerGradient;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(boxX + 40, 180);
        ctx.lineTo(boxX + boxW - 40, 180);
        ctx.stroke();

        // Score section with enhanced design
        ctx.font = "600 16px Poppins";
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.shadowBlur = 0;
        ctx.fillText("YOUR SCORE", canvas.width / 2, 210);

        // Score value with glow
        const scoreGradient = ctx.createLinearGradient(0, 235, canvas.width, 235);
        scoreGradient.addColorStop(0, '#4facfe');
        scoreGradient.addColorStop(1, '#00f2fe');

        ctx.font = "bold 48px Poppins";
        ctx.fillStyle = scoreGradient;
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#4facfe";
        ctx.strokeStyle = "rgba(0, 0, 0, 0.2)";
        ctx.lineWidth = 2;
        ctx.strokeText(this.value, canvas.width / 2, 250);
        ctx.fillText(this.value, canvas.width / 2, 250);

        // Best score with trophy icon
        ctx.font = "600 14px Poppins";
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.shadowBlur = 0;
        ctx.fillText("🏆 BEST SCORE", canvas.width / 2, 285);

        ctx.font = "bold 28px Poppins";
        const bestGradient = ctx.createLinearGradient(0, 310, canvas.width, 310);
        bestGradient.addColorStop(0, '#f093fb');
        bestGradient.addColorStop(1, '#f5576c');
        ctx.fillStyle = bestGradient;
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#f093fb";
        ctx.fillText(this.best, canvas.width / 2, 310);

        // Enhanced restart button with animation
        const btnY = 340;
        const btnPulse = Math.sin(frames * 0.1) * 3;

        // Button shadow
        ctx.shadowBlur = 30 + btnPulse;
        ctx.shadowColor = "rgba(102, 126, 234, 0.8)";

        // Button gradient
        const btnGradient = ctx.createLinearGradient(boxX + 50, btnY, boxX + boxW - 50, btnY + 45);
        btnGradient.addColorStop(0, '#667eea');
        btnGradient.addColorStop(0.5, '#764ba2');
        btnGradient.addColorStop(1, '#667eea');

        ctx.fillStyle = btnGradient;
        this.roundRect(ctx, boxX + 50, btnY, boxW - 100, 45, 23);
        ctx.fill();

        // Button border
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Button highlight
        const highlightGradient = ctx.createLinearGradient(boxX + 50, btnY, boxX + 50, btnY + 20);
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlightGradient;
        this.roundRect(ctx, boxX + 52, btnY + 2, boxW - 104, 20, 21);
        ctx.fill();

        // Button text
        ctx.font = "bold 20px Poppins";
        ctx.fillStyle = "#fff";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.fillText("▶  PLAY AGAIN", canvas.width / 2, btnY + 29);

        ctx.restore();
    },

    roundRect: function (ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    },

    reset: function () {
        this.value = 0;
        this.displayValue = 0;
    }
}

function resetGame() {
    bird.reset();
    pipes.reset();
    score.reset();
    clouds.reset();
    skyText.reset();
    particles.reset();
    frames = 0;
}

// Background with gradient
const bg = {
    draw: function () {
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87ceeb');
        gradient.addColorStop(0.5, '#e0f6ff');
        gradient.addColorStop(1, '#87ceeb');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
}

// Enhanced Clouds with varying opacity
const clouds = {
    position: [
        { x: 50, y: 50, size: 1, opacity: 0.8 },
        { x: 150, y: 80, size: 0.8, opacity: 0.6 },
        { x: 280, y: 40, size: 1.2, opacity: 0.9 },
        { x: 400, y: 100, size: 0.9, opacity: 0.7 }
    ],

    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let cloud = this.position[i];
            let x = cloud.x;
            let y = cloud.y;
            let s = cloud.size;

            ctx.save();
            ctx.globalAlpha = cloud.opacity;
            ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
            ctx.shadowBlur = 10;
            ctx.shadowColor = "rgba(255, 255, 255, 0.5)";

            ctx.beginPath();
            ctx.arc(x, y, 15 * s, 0, Math.PI * 2);
            ctx.arc(x + 15 * s, y - 5 * s, 12 * s, 0, Math.PI * 2);
            ctx.arc(x + 25 * s, y, 15 * s, 0, Math.PI * 2);
            ctx.arc(x + 35 * s, y - 3 * s, 10 * s, 0, Math.PI * 2);
            ctx.arc(x + 20 * s, y + 5 * s, 12 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    },

    update: function () {
        for (let i = 0; i < this.position.length; i++) {
            this.position[i].x -= 0.3 * this.position[i].size;
            if (this.position[i].x < -50) {
                this.position[i].x = canvas.width + 50;
            }
        }
    },

    reset: function () {
        this.position = [
            { x: 50, y: 50, size: 1, opacity: 0.8 },
            { x: 150, y: 80, size: 0.8, opacity: 0.6 },
            { x: 280, y: 40, size: 1.2, opacity: 0.9 },
            { x: 400, y: 100, size: 0.9, opacity: 0.7 }
        ];
    }
}

// Enhanced Sky Text with gradient
const skyText = {
    x: canvas.width,
    y: 150,
    speed: 1.5,
    text: "Rajkumar",

    draw: function () {
        ctx.save();

        // Create gradient for text
        const textGradient = ctx.createLinearGradient(this.x, 0, this.x + 200, 0);
        textGradient.addColorStop(0, '#667eea');
        textGradient.addColorStop(0.5, '#764ba2');
        textGradient.addColorStop(1, '#f093fb');

        ctx.shadowColor = "rgba(102, 126, 234, 0.5)";
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;

        ctx.fillStyle = textGradient;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4;
        ctx.font = "bold 40px Poppins";
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);

        ctx.restore();
    },

    update: function () {
        this.x -= this.speed;
        if (this.x < -200) {
            this.x = canvas.width + 50;
        }
    },

    reset: function () {
        this.x = canvas.width;
    }
}

// Foreground with pattern
const fg = {
    h: 50,
    dx: 2,
    x: 0,

    draw: function () {
        const fgGradient = ctx.createLinearGradient(0, canvas.height - this.h, 0, canvas.height);
        fgGradient.addColorStop(0, '#ded895');
        fgGradient.addColorStop(1, '#c9bd6f');

        ctx.fillStyle = fgGradient;
        ctx.fillRect(0, canvas.height - this.h, canvas.width, this.h);

        ctx.strokeStyle = "#b8a85f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - this.h);
        ctx.lineTo(canvas.width, canvas.height - this.h);
        ctx.stroke();

        // Grass pattern
        ctx.fillStyle = "#d5ce80";
        for (let i = this.x; i < canvas.width; i += 20) {
            ctx.fillRect(i, canvas.height - this.h + 10, 10, this.h - 10);
        }
    },

    update: function () {
        if (state.current == state.game) {
            this.x = (this.x - this.dx) % 20;
        }
    }
}

// Ambient particles in background
const ambientParticles = {
    list: [],

    init: function () {
        for (let i = 0; i < 30; i++) {
            this.list.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.2
            });
        }
    },

    draw: function () {
        ctx.save();
        this.list.forEach(p => {
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.restore();
    },

    update: function () {
        this.list.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
        });
    }
}

ambientParticles.init();

// Draw everything
function draw() {
    bg.draw();
    ambientParticles.draw();
    clouds.draw();
    skyText.draw();
    pipes.draw();
    fg.draw();
    bird.draw();
    particles.draw();
    score.draw();

    // Get Ready Message with glassmorphism
    if (state.current == state.getReady) {
        ctx.save();

        // Glass background
        ctx.fillStyle = "rgba(15, 12, 41, 0.7)";
        ctx.shadowBlur = 20;
        ctx.shadowColor = "rgba(102, 126, 234, 0.5)";
        score.roundRect(ctx, 60, 160, 360, 120, 20);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Pulsing text effect
        const pulse = Math.sin(frames * 0.05) * 0.1 + 1;
        ctx.font = `bold ${30 * pulse}px Poppins`;
        ctx.fillStyle = "white";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#4facfe";
        ctx.textAlign = "center";
        ctx.fillText("Get Ready", canvas.width / 2, 215);

        ctx.font = "600 18px Poppins";
        ctx.shadowBlur = 10;
        ctx.fillText("Click or Space to Fly", canvas.width / 2, 255);

        ctx.restore();
    }
}

// Update everything
function update() {
    bird.update();
    fg.update();
    pipes.update();
    clouds.update();
    skyText.update();
    particles.update();
    ambientParticles.update();
}

// Game Loop
function loop() {
    update();
    draw();
    frames++;
    requestAnimationFrame(loop);
}

// Start game
loop();
