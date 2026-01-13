// ====================================================
// VARIABLES
// ====================================================
let alienBullets = [];
let playerBullets = [];

let bossSpeed = 2;
let bossDirection = 1;
let bossSummonTimer = 0;

let alienDirection = 1;
let alienSpeed = 1;
let alienAnimationTimer = 0;
let alienFrame = 0;

let gameRunning = false;
let gameOver = false;

let score = 0;

let boss = null;
let bossBullets = [];
let bossActive = false;


// ====================================================
// SPRITES ALIEN
// ====================================================
const alienFrame1 = [
    "..###..###..",
    ".#..#####..#",
    "#...#.#.#...#",
    "#...#####...#",
    "#..#.#.#.#..#",
    ".#.#.....#.#.",
    "..##.....##.."
];

const alienFrame2 = [
    "..###..###..",
    ".#.#.###.#.#",
    "#..##.#.##..#",
    "#...#####...#",
    "#.#.#.#.#.#.#",
    "..#.......#..",
    "..##.....##.."
];


// ====================================================
// CANVAS
// ====================================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// ====================================================
// CONTROLES
// ====================================================
const keys = {};
document.addEventListener("keydown", (e) => keys[e.key] = true);
document.addEventListener("keyup", (e) => keys[e.key] = false);


// ====================================================
// JUGADOR
// ====================================================
const player = {
    x: 380,
    y: 520,
    speed: 6,
    color: "#ffffff"
};

function drawPixelShip(x, y, size) {
    const shipCenter = [
        "....#....",
        "...###...",
        "..#####..",
        ".#######.",
        "#########",
        ".#######.",
        "..#####..",
        "...###..."
    ];

    const shipLeft = [
        "....#....",
        "...##....",
        "..####...",
        ".#####...",
        "#######..",
        ".#####...",
        "..####...",
        "...##...."
    ];

    const shipRight = [
        "....#....",
        "....##...",
        "...####..",
        "...#####.",
        "..#######",
        "...#####.",
        "...####..",
        "....##..."
    ];

    let sprite = shipCenter;
    if (keys.ArrowLeft) sprite = shipLeft;
    else if (keys.ArrowRight) sprite = shipRight;

    for (let row = 0; row < sprite.length; row++) {
        for (let col = 0; col < sprite[row].length; col++) {
            if (sprite[row][col] === "#") {
                ctx.fillStyle = player.color;
                ctx.fillRect(x + col * size, y + row * size, size, size);
            }
        }
    }
}

function drawPlayer() {
    drawPixelShip(player.x, player.y, 4);
}

function playerShoot() {
    playerBullets.push({
        x: player.x + 16,
        y: player.y - 10,
        speed: 7
    });
}

function drawPlayerBullets() {
    ctx.fillStyle = "#00ccff";
    playerBullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 4, 12);
    });
}


// ====================================================
// ALIENS
// ====================================================
let aliens = [];

function createAliens() {
    aliens = [];

    const rows = 4;
    const cols = 6;

    const startX = 80;
    const startY = 80;

    const gapX = 100;
    const gapY = 60;

    const colors = ["#00aaff", "#ffdd00", "#ff4444", "#00ff00"];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            aliens.push({
                x: startX + c * gapX,
                y: startY + r * gapY,
                alive: true,
                color: colors[r]
            });
        }
    }
}

function drawPixelAlien(x, y, size, color) {
    const sprite = alienFrame === 0 ? alienFrame1 : alienFrame2;

    for (let row = 0; row < sprite.length; row++) {
        for (let col = 0; col < sprite[row].length; col++) {
            if (sprite[row][col] === "#") {
                ctx.fillStyle = color;
                ctx.fillRect(x + col * size, y + row * size, size, size);
            }
        }
    }
}

function drawAliens() {
    aliens.forEach(a => {
        if (a.alive) drawPixelAlien(a.x, a.y, 3, a.color);
    });
}


// ====================================================
// DISPARO DE ALIENS
// ====================================================
function alienShoot() {
    const shooters = aliens.filter(a => a.alive);
    if (shooters.length === 0) return;

    const alien = shooters[Math.floor(Math.random() * shooters.length)];

    alienBullets.push({
        x: alien.x + 18,
        y: alien.y + 20,
        speed: 5
    });
}

function drawAlienBullets() {
    ctx.fillStyle = "#ff3333";
    alienBullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 4, 14);
    });
}


// ====================================================
// JEFE FINAL COMPLETO
// ====================================================
function spawnBoss() {
    boss = {
        x: 300,
        y: 40,
        width: 160,
        height: 60,
        hp: 40
    };
    bossActive = true;
    bossBullets = [];
}

function drawBoss() {
    if (!bossActive) return;

    ctx.fillStyle = "#ff00ff";
    ctx.fillRect(boss.x, boss.y, boss.width, boss.height);

    ctx.fillStyle = "#000";
    ctx.fillRect(boss.x, boss.y - 12, boss.width, 8);

    ctx.fillStyle = "#ff3333";
    ctx.fillRect(
        boss.x,
        boss.y - 12,
        (boss.hp / 40) * boss.width,
        8
    );
}

function bossShoot() {
    if (!bossActive) return;

    let cx = boss.x + boss.width / 2;
    let cy = boss.y + boss.height;

    bossBullets.push({ x: cx, y: cy, dx: 0, dy: 6 });
    bossBullets.push({ x: cx, y: cy, dx: -2, dy: 6 });
    bossBullets.push({ x: cx, y: cy, dx: 2, dy: 6 });
}

function drawBossBullets() {
    ctx.fillStyle = "#ff00aa";
    bossBullets.forEach(b => {
        ctx.fillRect(b.x, b.y, 6, 18);
    });
}


// ====================================================
// JEFE — MOVIMIENTO Y ATAQUES
// ====================================================
function updateBossMovement() {
    if (!bossActive) return;

    boss.x += bossSpeed * bossDirection;

    if (boss.x <= 20 || boss.x + boss.width >= canvas.width - 20) {
        bossDirection *= -1;
    }

    if (boss.hp < 25) bossSpeed = 3;
    if (boss.hp < 15) bossSpeed = 4;

    boss.y += 0.05;

    if (boss.y > 380) triggerGameOver();
}


// ====================================================
// UPDATE
// ====================================================
function update() {
    if (!gameRunning) return;

    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    alienAnimationTimer++;

    if (alienAnimationTimer % 25 === 0) {
        alienFrame = (alienFrame + 1) % 2;
    }

    if (!bossActive && alienAnimationTimer % 15 === 0) {
        if (Math.random() < 0.9) alienShoot();
    }

    if (!bossActive) {
        let moveDown = false;

        aliens.forEach(a => {
            if (!a.alive) return;
            a.x += alienSpeed * alienDirection;
            if (a.x > canvas.width - 50 || a.x < 10) moveDown = true;
        });

        if (moveDown) {
            alienDirection *= -1;
            aliens.forEach(a => a.y += 20);
        }
    }

    alienBullets.forEach(b => b.y += b.speed);
    alienBullets = alienBullets.filter(b => b.y < canvas.height + 20);

    playerBullets.forEach(b => b.y -= b.speed);
    playerBullets = playerBullets.filter(b => b.y > -20);


    // JEFE: disparo + balas + mini aliens
    if (bossActive) {

        if (alienAnimationTimer % 40 === 0) bossShoot();

        bossBullets.forEach(b => {
            b.x += b.dx;
            b.y += b.dy;
        });

        bossBullets = bossBullets.filter(b => b.y < canvas.height + 20);

        bossSummonTimer++;
        if (bossSummonTimer >= 200) {
            bossSummonTimer = 0;
            aliens.push({
                x: boss.x + boss.width / 2 - 10,
                y: boss.y + boss.height,
                alive: true,
                mini: true,
                color: "#ff00ff"
            });
        }

        aliens.forEach(a => {
            if (a.mini && a.alive) {
                a.y += 3;
                if (a.y > canvas.height) a.alive = false;
            }
        });
    }

    // GAME OVER si alien toca escudo
    // Escudos vs aliens
shields.forEach(s => {
    if (!s.alive) return;

    aliens.forEach(a => {
        if (!a.alive) return;

        if (
            a.x < s.x + s.size &&
            a.x + 40 > s.x &&
            a.y < s.y + s.size &&
            a.y + 30 > s.y
        ) {

            // MINI ALIEN: solo daña el escudo y desaparece
            if (a.mini) {
                s.hp -= 3;   // daño fuerte
                a.alive = false;

                if (s.hp <= 0) s.alive = false;
                return; // NO activa game over
            }

            // ALIEN GRANDE: game over inmediato
            triggerGameOver();
        }
    });
});

}


// ====================================================
// LOOP
// ====================================================
function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameRunning) {
        update();
        updateBossMovement();
        drawPlayer();
        drawAliens();
        drawBoss();
        drawAlienBullets();
        drawBossBullets();
        drawPlayerBullets();

        drawShields();
        checkShieldCollisions();
    }

    // Puntaje
    ctx.fillStyle = "white";
    ctx.font = "22px Arial";
    ctx.fillText("SCORE: " + score, 20, 30);


    // COLISIÓN balas enemigas → jugador
    alienBullets.forEach(b => {
        if (
            b.x > player.x &&
            b.x < player.x + 40 &&
            b.y > player.y &&
            b.y < player.y + 40
        ) triggerGameOver();
    });

    bossBullets.forEach(b => {
        if (
            b.x > player.x &&
            b.x < player.x + 40 &&
            b.y > player.y &&
            b.y < player.y + 40
        ) triggerGameOver();
    });


    // COLISIÓN jugador → alien + mini alien
    playerBullets.forEach(b => {
        aliens.forEach(a => {
            if (
                a.alive &&
                b.x > a.x &&
                b.x < a.x + 40 &&
                b.y > a.y &&
                b.y < a.y + 40
            ) {
                a.alive = false;
                score += a.mini ? 50 : 100;
                b.y = -999;
            }
        });
    });


    // ACTIVAR JEFE
// ACTIVAR JEFE FINAL SI TODOS LOS ALIENS NORMALES MUEREN
if (!bossActive && aliens.filter(a => !a.mini).every(a => !a.alive)) {
    spawnBoss();
}

    // COLISIÓN jugador → JEFE
    if (bossActive) {
        playerBullets.forEach(b => {
            if (
                b.x > boss.x &&
                b.x < boss.x + boss.width &&
                b.y > boss.y &&
                b.y < boss.y + boss.height
            ) {
                boss.hp--;
                b.y = -999;
                score += 10;

                if (boss.hp <= 0) {
                    score += 1000;
                    bossActive = false;
                    triggerVictory();
                }
            }
        });
    }

    requestAnimationFrame(loop);
}
loop();


// ====================================================
// INPUT
// ====================================================
document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "NumpadEnter") {
        if (!gameRunning || gameOver) initGame();
    }

    if (e.code === "Space" && gameRunning) {
        playerShoot();
    }
});


// ====================================================
// INIT GAME
// ====================================================
function initGame() {
    gameRunning = true;
    gameOver = false;
    score = 0;

    player.x = 380;
    player.y = 520;

    createAliens();
    alienBullets = [];
    playerBullets = [];
    bossBullets = [];
    bossActive = false;

    createShields();

    const title = document.getElementById("overlay-title");
    const msg = document.getElementById("overlay-message");

    title.textContent = "SPACE SHOOTER";
    title.style.color = "#0f0";
    msg.textContent = "";

    document.getElementById("overlay").classList.add("hidden");
}


// ====================================================
// GAME OVER
// ====================================================
function triggerGameOver() {
    if (gameOver) return; 
    gameRunning = false;
    gameOver = true;

    añadirScoreTabla();

    const overlay = document.getElementById("overlay");
    const title = document.getElementById("overlay-title");
    const msg = document.getElementById("overlay-message");

    title.textContent = "GAME OVER";
    title.style.color = "#ff3333";
    msg.textContent = "Presiona ENTER para reiniciar";

    overlay.classList.remove("hidden");
}


// ====================================================
// VICTORIA
// ====================================================
function triggerVictory() {
    if (gameOver) return; 
    gameRunning = false;
    gameOver = true;

    const overlay = document.getElementById("overlay");
    const title = document.getElementById("overlay-title");
    const msg = document.getElementById("overlay-message");

    title.textContent = "¡VICTORIA!";
    title.style.color = "#00ff88";
    msg.textContent = "Presiona ENTER para jugar otra vez";

    overlay.classList.remove("hidden");
}
