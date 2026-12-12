/* =========================================================
   RETRO 8-BIT WEB AUDIO SFX ENGINE (No external files!)
   ========================================================= */
let sfxEnabled = true;
let audioCtx = null;

function playTone(freq, duration = 0.08, type = "square", gainVal = 0.05) {
    if (!sfxEnabled) return;
    try {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            audioCtx = new Ctx();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch {
        // Ignore blocked audio contexts cleanly
    }
}

const sfxToggle = document.getElementById("sfxToggle");
sfxToggle.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    sfxToggle.textContent = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
    sfxToggle.classList.toggle("muted", !sfxEnabled);
    if (sfxEnabled) playTone(660, 0.06);
});


/* =========================================================
   CARTRIDGE SWITCHER
   ========================================================= */
let activeGame = "bugs";
const TITLES = {
    bugs: "cartridge_01 // bug_squasher.exe",
    snake: "cartridge_02 // pixel_snake.exe",
    merge: "cartridge_03 // 2048_dev_merge.exe",
    memory: "cartridge_04 // memory_match.exe"
};

document.querySelectorAll(".cart-btn[data-game]").forEach(btn => {
    btn.addEventListener("click", () => {
        activeGame = btn.dataset.game;
        document.querySelectorAll(".cart-btn[data-game]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".game-panel").forEach(p => { p.hidden = true; });
        document.getElementById(`panel-${activeGame}`).hidden = false;
        document.getElementById("consoleTitle").textContent = TITLES[activeGame];
        playTone(520, 0.05);
    });
});


/* =========================================================
   GAME 1: BUG SQUASHER
   ========================================================= */
(() => {
    const grid = document.getElementById("bugGrid");
    const scoreEl = document.getElementById("bugScore");
    const comboEl = document.getElementById("bugCombo");
    const timeEl = document.getElementById("bugTime");
    const bestEl = document.getElementById("bugBest");
    const startBtn = document.getElementById("bugStart");

    let score = 0;
    let combo = 1;
    let timeLeft = 30;
    let running = false;
    let spawnTimer = null;
    let clockTimer = null;
    let best = Number(localStorage.getItem("abhi_bug_best") || 0);
    bestEl.textContent = best;

    const holes = [];
    for (let i = 0; i < 9; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hole";
        btn.dataset.kind = "";
        grid.appendChild(btn);
        holes.push(btn);

        btn.addEventListener("click", () => {
            if (!running) return;
            const kind = btn.dataset.kind;
            if (!kind) {
                combo = 1;
                score = Math.max(0, score - 5);
                playTone(180, 0.08);
            } else {
                const pts = kind === "star" ? 50 : kind === "leak" ? 25 : 10;
                score += pts * combo;
                combo = Math.min(5, combo + 1);
                btn.dataset.kind = "";
                btn.className = "hole whacked";
                btn.innerHTML = `✓<span class="hole-tag">+${pts * (combo - 1 || 1)}</span>`;
                playTone(kind === "star" ? 880 : 620, 0.07);
                setTimeout(() => {
                    if (!btn.dataset.kind) {
                        btn.className = "hole";
                        btn.innerHTML = "";
                    }
                }, 180);
            }
            scoreEl.textContent = score;
            comboEl.textContent = `x${combo}`;
        });
    }

    function clearHoles() {
        holes.forEach(h => {
            h.dataset.kind = "";
            h.className = "hole";
            h.innerHTML = "";
        });
    }

    function spawnBug() {
        if (!running) return;
        clearHoles();
        const count = timeLeft < 12 ? 2 : 1;
        for (let k = 0; k < count; k++) {
            const idx = Math.floor(Math.random() * holes.length);
            const h = holes[idx];
            if (h.dataset.kind) continue;
            const r = Math.random();
            const kind = r > 0.86 ? "star" : r > 0.62 ? "leak" : "bug";
            h.dataset.kind = kind;
            h.className = `hole ${kind}`;
            h.innerHTML = kind === "star"
                ? `⭐<span class="hole-tag">+50</span>`
                : kind === "leak"
                    ? `🔥<span class="hole-tag">LEAK</span>`
                    : `🐛<span class="hole-tag">BUG</span>`;
        }
        const speed = Math.max(420, 820 - (30 - timeLeft) * 12);
        spawnTimer = setTimeout(spawnBug, speed);
    }

    startBtn.addEventListener("click", () => {
        clearTimeout(spawnTimer);
        clearInterval(clockTimer);
        score = 0;
        combo = 1;
        timeLeft = 30;
        running = true;
        scoreEl.textContent = "0";
        comboEl.textContent = "x1";
        timeEl.textContent = "30";
        startBtn.textContent = "Restart";
        playTone(540, 0.08);
        spawnBug();

        clockTimer = setInterval(() => {
            timeLeft -= 1;
            timeEl.textContent = timeLeft;
            if (timeLeft <= 0) {
                running = false;
                clearTimeout(spawnTimer);
                clearInterval(clockTimer);
                clearHoles();
                if (score > best) {
                    best = score;
                    localStorage.setItem("abhi_bug_best", String(best));
                    bestEl.textContent = best;
                    playTone(980, 0.16);
                } else {
                    playTone(300, 0.14);
                }
                startBtn.textContent = "Play Again";
            }
        }, 1000);
    });
})();


/* =========================================================
   GAME 2: PIXEL SNAKE
   ========================================================= */
(() => {
    const canvas = document.getElementById("snakeCanvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("snakeScore");
    const bestEl = document.getElementById("snakeBest");
    const statusEl = document.getElementById("snakeStatus");
    const startBtn = document.getElementById("snakeStart");

    const GRID = 19;
    const CELL = canvas.width / GRID;
    let snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 14, y: 9 };
    let score = 0;
    let best = Number(localStorage.getItem("abhi_snake_best") || 0);
    let running = false;
    let paused = false;
    let tickTimer = null;

    bestEl.textContent = best;

    function placeFood() {
        while (true) {
            const candidate = {
                x: Math.floor(Math.random() * GRID),
                y: Math.floor(Math.random() * GRID)
            };
            if (!snake.some(s => s.x === candidate.x && s.y === candidate.y)) {
                food = candidate;
                return;
            }
        }
    }

    function draw() {
        ctx.fillStyle = "#fdf6e3";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Graph lines
        ctx.strokeStyle = "rgba(26,26,26,0.06)";
        ctx.lineWidth = 1;
        for (let i = 1; i < GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL, 0);
            ctx.lineTo(i * CELL, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * CELL);
            ctx.lineTo(canvas.width, i * CELL);
            ctx.stroke();
        }

        // Coin food
        ctx.fillStyle = "#ffd84d";
        ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
        ctx.strokeStyle = "#1a1a1a";
        ctx.lineWidth = 2;
        ctx.strokeRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);

        // Snake segments
        snake.forEach((seg, idx) => {
            ctx.fillStyle = idx === 0 ? "#2f7d32" : "#6cc24a";
            ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
            ctx.strokeStyle = "#1a1a1a";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
        });
    }

    function step() {
        if (!running || paused) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

        if (
            head.x < 0 || head.x >= GRID ||
            head.y < 0 || head.y >= GRID ||
            snake.some(s => s.x === head.x && s.y === head.y)
        ) {
            running = false;
            clearInterval(tickTimer);
            statusEl.textContent = "GAME OVER";
            playTone(160, 0.2);
            return;
        }

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreEl.textContent = score;
            if (score > best) {
                best = score;
                localStorage.setItem("abhi_snake_best", String(best));
                bestEl.textContent = best;
            }
            playTone(760, 0.06);
            placeFood();
        } else {
            snake.pop();
        }
        draw();
    }

    function startSnake() {
        clearInterval(tickTimer);
        snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
        dir = { x: 1, y: 0 };
        nextDir = { x: 1, y: 0 };
        score = 0;
        paused = false;
        running = true;
        scoreEl.textContent = "0";
        statusEl.textContent = "PLAYING";
        placeFood();
        draw();
        playTone(540, 0.06);
        tickTimer = setInterval(step, 115);
    }

    function setDirection(name) {
        if (!running) return;
        const map = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };
        const candidate = map[name];
        if (!candidate) return;
        if (candidate.x + dir.x === 0 && candidate.y + dir.y === 0) return;
        nextDir = candidate;
    }

    startBtn.addEventListener("click", startSnake);
    document.querySelectorAll("[data-dir]").forEach(btn => {
        btn.addEventListener("click", () => {
            if (!running) startSnake();
            setDirection(btn.dataset.dir);
        });
    });

    window.addEventListener("keydown", e => {
        if (activeGame !== "snake") return;
        const keyMap = {
            ArrowUp: "up", w: "up", W: "up",
            ArrowDown: "down", s: "down", S: "down",
            ArrowLeft: "left", a: "left", A: "left",
            ArrowRight: "right", d: "right", D: "right"
        };
        if (keyMap[e.key]) {
            e.preventDefault();
            if (!running) startSnake();
            setDirection(keyMap[e.key]);
        } else if (e.key === " " && running) {
            e.preventDefault();
            paused = !paused;
            statusEl.textContent = paused ? "PAUSED" : "PLAYING";
        }
    });

    draw();
})();


/* =========================================================
   GAME 3: 2048 DEV MERGE
   ========================================================= */
(() => {
    const gridEl = document.getElementById("grid2048");
    const scoreEl = document.getElementById("mScore");
    const bestEl = document.getElementById("mBest");
    const restartBtn = document.getElementById("mRestart");
    const undoBtn = document.getElementById("mUndo");

    const LABELS = {
        2: "HTML", 4: "CSS", 8: "JS", 16: "TS", 32: "REACT",
        64: "PY", 128: "NODE", 256: "PG", 512: "REDIS", 1024: "K8S", 2048: "WIN!"
    };

    let board = [];
    let score = 0;
    let prevSnapshot = null;
    let best = Number(localStorage.getItem("abhi_2048_best") || 0);
    bestEl.textContent = best;

    function spawnTile() {
        const empties = [];
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (board[r][c] === 0) empties.push([r, c]);
            }
        }
        if (empties.length === 0) return;
        const [r, c] = empties[Math.floor(Math.random() * empties.length)];
        board[r][c] = Math.random() < 0.85 ? 2 : 4;
    }

    function render() {
        gridEl.innerHTML = "";
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const v = board[r][c];
                const cell = document.createElement("div");
                cell.className = v ? `cell-2048 v${Math.min(2048, v)}` : "cell-2048";
                if (v) {
                    cell.innerHTML = `<strong>${v}</strong><span>${LABELS[v] || "DEV"}</span>`;
                }
                gridEl.appendChild(cell);
            }
        }
        scoreEl.textContent = score;
        if (score > best) {
            best = score;
            localStorage.setItem("abhi_2048_best", String(best));
            bestEl.textContent = best;
        }
    }

    function slideRow(row) {
        const nonZero = row.filter(v => v !== 0);
        const out = [];
        let gained = 0;
        for (let i = 0; i < nonZero.length; i++) {
            if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
                const merged = nonZero[i] * 2;
                out.push(merged);
                gained += merged;
                i += 1;
            } else {
                out.push(nonZero[i]);
            }
        }
        while (out.length < 4) out.push(0);
        return { out, gained };
    }

    function move(dirName) {
        const snapshot = { board: board.map(r => [...r]), score };
        let changed = false;
        let totalGain = 0;

        const getRow = idx => {
            if (dirName === "left") return [...board[idx]];
            if (dirName === "right") return [...board[idx]].reverse();
            if (dirName === "up") return [board[0][idx], board[1][idx], board[2][idx], board[3][idx]];
            return [board[3][idx], board[2][idx], board[1][idx], board[0][idx]];
        };

        const setRow = (idx, vals) => {
            for (let i = 0; i < 4; i++) {
                if (dirName === "left") board[idx][i] = vals[i];
                else if (dirName === "right") board[idx][3 - i] = vals[i];
                else if (dirName === "up") board[i][idx] = vals[i];
                else board[3 - i][idx] = vals[i];
            }
        };

        for (let idx = 0; idx < 4; idx++) {
            const orig = getRow(idx);
            const { out, gained } = slideRow(orig);
            if (orig.some((v, i) => v !== out[i])) changed = true;
            totalGain += gained;
            setRow(idx, out);
        }

        if (changed) {
            prevSnapshot = snapshot;
            score += totalGain;
            spawnTile();
            render();
            playTone(totalGain > 0 ? 640 : 380, 0.05);
        }
    }

    function init2048() {
        board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        score = 0;
        prevSnapshot = null;
        spawnTile();
        spawnTile();
        render();
    }

    restartBtn.addEventListener("click", () => {
        init2048();
        playTone(500, 0.06);
    });

    undoBtn.addEventListener("click", () => {
        if (!prevSnapshot) return;
        board = prevSnapshot.board;
        score = prevSnapshot.score;
        prevSnapshot = null;
        render();
        playTone(420, 0.05);
    });

    document.querySelectorAll("[data-merge-dir]").forEach(btn => {
        btn.addEventListener("click", () => move(btn.dataset.mergeDir));
    });

    window.addEventListener("keydown", e => {
        if (activeGame !== "merge") return;
        const map = {
            ArrowUp: "up", w: "up", W: "up",
            ArrowDown: "down", s: "down", S: "down",
            ArrowLeft: "left", a: "left", A: "left",
            ArrowRight: "right", d: "right", D: "right"
        };
        if (map[e.key]) {
            e.preventDefault();
            move(map[e.key]);
        }
    });

    init2048();
})();


/* =========================================================
   GAME 4: MEMORY MATCH (3 LEVELS + TIMER + STARS)
   ========================================================= */
(() => {
    const ICONS = [
        "html5/html5-original",
        "css3/css3-original",
        "javascript/javascript-original",
        "typescript/typescript-original",
        "react/react-original",
        "python/python-original",
        "postgresql/postgresql-original",
        "redis/redis-original",
        "git/git-original",
        "nodejs/nodejs-original"
    ];
    const LEVELS = [
        { cols: 3, rows: 3, maxW: "340px" },
        { cols: 4, rows: 4, maxW: "440px" },
        { cols: 5, rows: 4, maxW: "540px" }
    ];

    const board = document.getElementById("board");
    const winBox = document.getElementById("win");
    const timeEl = document.getElementById("memTime");
    let level = 0, total = 0, first = null, lock = false, moves = 0, pairs = 0;
    let seconds = 0, timerId = null;

    function show() {
        document.getElementById("lvl").textContent = level + 1;
        document.getElementById("moves").textContent = moves;
        document.getElementById("pairs").textContent = pairs;
        document.getElementById("total").textContent = total;
    }

    function start() {
        clearInterval(timerId);
        const cfg = LEVELS[level];
        total = Math.floor((cfg.cols * cfg.rows) / 2);
        board.innerHTML = "";
        board.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
        board.style.maxWidth = cfg.maxW;
        moves = 0; pairs = 0; first = null; lock = false; seconds = 0;
        timeEl.textContent = "0";
        winBox.classList.remove("show");
        show();

        timerId = setInterval(() => {
            seconds += 1;
            timeEl.textContent = seconds;
        }, 1000);

        const picks = ICONS.slice(0, total);
        const cards = [...picks, ...picks].sort(() => Math.random() - 0.5);
        if ((cfg.cols * cfg.rows) % 2) {
            cards.splice(Math.floor(cards.length / 2), 0, "FREE");
        }

        cards.forEach(p => {
            if (p === "FREE") {
                const f = document.createElement("div");
                f.className = "free";
                f.textContent = "★";
                board.appendChild(f);
                return;
            }
            const c = document.createElement("button");
            c.type = "button";
            c.className = "card";
            c.dataset.k = p;
            c.innerHTML =
                `<div class="inner"><div class="face back">?</div>` +
                `<div class="face front"><img alt="" src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${p}.svg"></div></div>`;
            c.addEventListener("click", () => flip(c));
            board.appendChild(c);
        });
    }

    function flip(c) {
        if (lock || c.classList.contains("flipped")) return;
        c.classList.add("flipped");
        playTone(480, 0.04);
        if (!first) { first = c; return; }

        moves++;
        if (first.dataset.k === c.dataset.k) {
            first.classList.add("matched");
            c.classList.add("matched");
            first = null;
            pairs++;
            show();
            playTone(720, 0.08);
            if (pairs === total) setTimeout(win, 380);
        } else {
            lock = true;
            const a = first;
            first = null;
            show();
            setTimeout(() => {
                a.classList.remove("flipped");
                c.classList.remove("flipped");
                lock = false;
            }, 680);
        }
    }

    function win() {
        clearInterval(timerId);
        const last = level === LEVELS.length - 1;
        const stars = moves <= total + 3 ? "★★★" : moves <= total * 2 ? "★★☆" : "★☆☆";
        document.getElementById("winTitle").textContent = last ? "ARCADE MASTER!" : `LEVEL ${level + 1} CLEAR!`;
        document.getElementById("winStars").textContent = stars;
        document.getElementById("finalMoves").textContent = moves;
        document.getElementById("finalTime").textContent = seconds;
        document.getElementById("next").textContent = last ? "Play from Level 1" : "Next Level →";
        winBox.classList.add("show");
        playTone(940, 0.16);
    }

    document.getElementById("restart").onclick = start;
    document.getElementById("next").onclick = () => {
        level = level < LEVELS.length - 1 ? level + 1 : 0;
        start();
    };
    start();
})();
