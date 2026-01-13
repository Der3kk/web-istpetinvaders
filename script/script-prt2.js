// ====================================================
// ESCUDOS — SCRIPT SECUNDARIO
// ====================================================

let shields = [];

// Crear escudos
function createShields() {
    shields = [];

    const shieldCount = 4; 
    const shieldWidth = 60;
    const shieldHeight = 40;
    const blockSize = 6;

    const startX = 120;
    const gap = 180;

    for (let s = 0; s < shieldCount; s++) {
        let shieldX = startX + s * gap;
        let shieldY = 455;

        for (let row = 0; row < shieldHeight / blockSize; row++) {
            for (let col = 0; col < shieldWidth / blockSize; col++) {

                // Hueco central típico de Space Invaders
                if (row > 4 && row < 7 && col > 6 && col < 14) continue;

                shields.push({
                    x: shieldX + col * blockSize,
                    y: shieldY + row * blockSize,
                    size: blockSize,
                    alive: true,
                    hp:3,
                    color: "#0bff27ff"

                });
            }
        }
    }
}

// Dibujar escudos
function drawShields() {
    shields.forEach(s => {
        if (!s.alive) return;

        // Cambiar color según vida
        let color = "#00ff77"; // verde fuerte
        if (s.hp === 2) color = "#bfff00ff"; // verde/amarillo
        if (s.hp === 1) color = "#ff4444"; // rojo

        ctx.fillStyle = color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
    });
}


// Colisiones con escudos
function checkShieldCollisions() {

    // Balas del jugador
    playerBullets.forEach(b => {
        shields.forEach(s => {
            if (
                s.alive &&
                b.x + 4 > s.x &&
                b.x < s.x + s.size &&
                b.y < s.y + s.size &&
                b.y + 12 > s.y
            ) {
                s.hp--;
                b.y = -999;

                if (s.hp <= 0) s.alive = false;
            }
        });
    });

    // Balas de aliens
    alienBullets.forEach(b => {
        shields.forEach(s => {
            if (
                s.alive &&
                b.x + 4 > s.x &&
                b.x < s.x + s.size &&
                b.y < s.y + s.size &&
                b.y + 14 > s.y
            ) {
                s.hp--;
                b.y = 9999;

                if (s.hp <= 0) s.alive = false;
            }
        });
    });

    // Balas del jefe
    bossBullets.forEach(b => {
        shields.forEach(s => {
            if (
                s.alive &&
                b.x + 6 > s.x &&
                b.x < s.x + s.size &&
                b.y < s.y + s.size &&
                b.y + 18 > s.y
            ) {
                s.hp -= 2; // jefe hace más daño
                b.y = 9999;

                if (s.hp <= 0) s.alive = false;
            }
        });
    });
}
function añadirScoreTabla() {
    const tbody = document.querySelector("#score-tabla tbody");
    const row = document.createElement("tr");

    const attemptCell = document.createElement("td");
    const scoreCell = document.createElement("td");

    attemptCell.textContent = tbody.children.length + 1;
    scoreCell.textContent = score;

    row.appendChild(attemptCell);
    row.appendChild(scoreCell);
    tbody.appendChild(row);
}

