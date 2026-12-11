// MazeBall'daki mekaniğin küçük bir versiyonu.
// Her taşın açık kenarları [Kuzey, Doğu, Güney, Batı] dizisiyle tutulur,
// döndürme bu diziyi saat yönünde kaydırır. Girişten akan "lav" DFS ile bulunur.

const SHAPES = {
    I: { ports: [1, 0, 1, 0], d: "M50 0 V100" },
    L: { ports: [1, 1, 0, 0], d: "M50 0 V50 H100" },
    T: { ports: [1, 1, 0, 1], d: "M0 50 H100 M50 50 V0" }
};

// [tip, başlangıç dönüşü]. Çözümde yol: girişten (1,0) başlar, (1,5)'ten çıkar.
const LAYOUT = [
    [["L", 2], ["L", 0], ["I", 0], ["L", 0], ["I", 0], ["L", 1]],
    [["I", 0], ["L", 1], ["T", 1], ["I", 1], ["L", 2], ["I", 0]],
    [["T", 2], ["I", 0], ["L", 3], ["L", 1], ["L", 0], ["T", 0]]
];

const ROWS = 3, COLS = 6;
const ENTRY_ROW = 1, EXIT_ROW = 1;
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // K, D, G, B

const board = document.getElementById("board");
const note = document.getElementById("puzzleNote");
const portOut = document.getElementById("portOut");
let solved = false;

const grid = LAYOUT.map((row, r) => row.map(([type, rot], c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.setAttribute("aria-label", `Satır ${r + 1}, sütun ${c + 1}: döndürmek için tıkla`);
    btn.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPES[type].d}"/></svg>`;
    board.appendChild(btn);

    // turns hiç sıfırlanmaz, böylece animasyon hep saat yönünde döner
    const cell = { type, turns: rot, btn, svg: btn.firstChild };
    cell.svg.style.transform = `rotate(${cell.turns * 90}deg)`;
    btn.addEventListener("click", () => {
        cell.turns++;
        cell.svg.style.transform = `rotate(${cell.turns * 90}deg)`;
        update();
    });
    return cell;
}));

function ports(cell) {
    const base = SHAPES[cell.type].ports;
    const k = cell.turns % 4;
    const out = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) out[(i + k) % 4] = base[i];
    return out;
}

// Girişe bağlı tüm taşları bulur (yığıt ile DFS)
function flow() {
    const seen = grid.map(row => row.map(() => false));
    if (!ports(grid[ENTRY_ROW][0])[3]) return { seen, reachedExit: false };

    const stack = [[ENTRY_ROW, 0]];
    seen[ENTRY_ROW][0] = true;
    let reachedExit = false;

    while (stack.length) {
        const [r, c] = stack.pop();
        const p = ports(grid[r][c]);
        if (r === EXIT_ROW && c === COLS - 1 && p[1]) reachedExit = true;

        for (let d = 0; d < 4; d++) {
            if (!p[d]) continue;
            const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || seen[nr][nc]) continue;
            if (!ports(grid[nr][nc])[(d + 2) % 4]) continue; // karşı kenar açık olmalı
            seen[nr][nc] = true;
            stack.push([nr, nc]);
        }
    }
    return { seen, reachedExit };
}

function update() {
    const { seen, reachedExit } = flow();
    grid.forEach((row, r) => row.forEach((cell, c) => cell.btn.classList.toggle("flow", seen[r][c])));
    portOut.classList.toggle("on", reachedExit);

    if (reachedExit && !solved) {
        solved = true;
        note.innerHTML = 'Yol tamamlandı. Bu mekaniğin tam halini <a href="https://eneserkani.github.io/Game/">MazeBall</a>\'da oynayabilirsin.';
    } else if (!reachedExit && solved) {
        solved = false;
        note.textContent = "Yol koptu. Taşları döndürüp tekrar bağla.";
    }
}

update();
