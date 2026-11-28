(() => {
  const host = document.getElementById("toy-games");
  if (!host) return;

  const names = ["czhg", "yyt"];
  const games = [
    { id: "territory", title: "星星地盘", icon: "★", pieces: ["⚑", "⚐"], scoreUnit: "分" },
    { id: "connect-four", title: "四子棋", icon: "⠿", pieces: ["●", "◎"], pieceNames: ["实心棋", "环纹棋"], rows: 6, columns: 7, streak: 4 },
    { id: "memory", title: "翻牌配对", icon: "▧", pieces: ["◆", "◇"], scoreUnit: "对" },
    { id: "reaction", title: "抢拍", icon: "ϟ", pieces: ["◆", "◇"], scoreUnit: "分" }
  ];

  const cards = [
    { name: "爱心", color: "#bf564f", art: [".##..##.", "########", "########", ".######.", "..####..", "...##..."] },
    { name: "星星", color: "#a15c24", art: ["...##...", "...##...", "########", ".######.", "..####..", ".##..##."] },
    { name: "小花", color: "#a05b88", art: ["...##...", ".######.", ".##..##.", ".##..##.", ".######.", "...##..."] },
    { name: "月亮", color: "#546bb1", art: ["..####..", ".###....", "###.....", "###...##", ".#######", "..#####."] },
    { name: "蝴蝶结", color: "#b9486a", art: ["##....##", "###..###", "########", "########", "###..###", "##....##"] },
    { name: "小树", color: "#4d8164", art: ["...##...", "..####..", "...##...", ".######.", "########", "...##..."] }
  ];

  /*
   * The plain-board line and drop rules are adapted from Narabe 1.4.0
   * (https://github.com/johnmorrisdotca/narabe), using this room's rectangular grid.
   * MIT License. Copyright (c) 2026 John Morris.
   *
   * Permission is hereby granted, free of charge, to any person obtaining a copy
   * of this software and associated documentation files (the "Software"), to deal
   * in the Software without restriction, including without limitation the rights
   * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   * copies of the Software, and to permit persons to whom the Software is
   * furnished to do so, subject to the following conditions:
   *
   * The above copyright notice and this permission notice shall be included in all
   * copies or substantial portions of the Software.
   *
   * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   * SOFTWARE.
   */
  const lineSteps = [[0, 1], [1, 0], [1, 1], [1, -1]];

  function runFrom(grid, row, column, rowStep, columnStep, stone) {
    const run = [];
    let nextRow = row + rowStep;
    let nextColumn = column + columnStep;
    while (grid[nextRow]?.[nextColumn] === stone) {
      run.push([nextRow, nextColumn]);
      nextRow += rowStep;
      nextColumn += columnStep;
    }
    return run;
  }

  function findWinningLine(grid, row, column, winLength) {
    const stone = grid[row][column];
    for (const [rowStep, columnStep] of lineSteps) {
      const back = runFrom(grid, row, column, -rowStep, -columnStep, stone);
      const forward = runFrom(grid, row, column, rowStep, columnStep, stone);
      const cells = [...back.reverse(), [row, column], ...forward];
      if (cells.length >= winLength) return cells;
    }
    return [];
  }

  function dropTarget(grid, column) {
    for (let row = grid.length - 1; row >= 0; row--) {
      if (grid[row][column] === null) return row;
    }
    return null;
  }

  function button(label, className) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = label;
    return element;
  }

  function createGame(game, panel) {
    const scoreboard = document.createElement("div");
    scoreboard.className = "toy-scoreboard";
    const players = names.map((name, index) => {
      const player = document.createElement("div");
      player.className = "toy-player";
      player.dataset.player = index;
      const piece = document.createElement("span");
      piece.className = "toy-player-piece";
      piece.setAttribute("aria-hidden", "true");
      piece.textContent = game.pieces[index];
      const nameTag = document.createElement("span");
      nameTag.textContent = name;
      const score = document.createElement("span");
      score.className = "toy-player-score";
      player.append(piece, nameTag);
      if (game.scoreUnit) {
        score.textContent = `0 ${game.scoreUnit}`;
        player.append(score);
      }
      scoreboard.append(player);
      return { element: player, score };
    });

    const status = document.createElement("p");
    status.className = "toy-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    const board = document.createElement("div");
    board.className = `toy-board toy-board--${game.id}`;
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", `${game.title}游戏区`);

    const reset = button("重新开局", "toy-reset");
    panel.append(scoreboard, status, board, reset);

    function update(turn, message, scores) {
      players.forEach(({ element, score }, index) => {
        element.classList.toggle("toy-player--current", index === turn);
        if (scores) score.textContent = `${scores[index]} ${game.scoreUnit}`;
      });
      status.textContent = message;
    }

    if (game.id === "reaction") {
      const reaction = createReactionGame(board, update);
      reset.addEventListener("click", reaction.reset);
      return reaction.pause;
    }

    if (game.id === "territory") {
      const rules = document.createElement("p");
      rules.id = "toy-territory-rules";
      rules.className = "toy-territory-rules";
      rules.textContent = "点按高亮的相邻空格占领它，也可以用方向键选格、按回车占领。普通格 1 分，星星格 2 分。无处可走的一方跳过，棋盘占满后分多的一方获胜。";
      board.before(rules);
      board.setAttribute("aria-describedby", rules.id);
      reset.addEventListener("click", createTerritoryGame(game, board, update));
      return;
    }

    const resetBoard = game.id === "memory" ? createMemoryGame(board, update) : createConnectFour(game, board, update);
    reset.addEventListener("click", resetBoard);
  }

  function createTerritoryGame(game, board, update) {
    const side = 5;
    const size = side * side;
    const stars = new Set([2, 10, 12, 14, 22]);
    const grid = Array(size).fill(null);
    const scores = [0, 0];
    let first = 1;
    let turn;
    let latest;
    let focused = 1;
    let finished;

    const cells = grid.map((_, index) => {
      const row = Math.floor(index / side);
      const column = index % side;
      const tile = button("", "toy-territory-tile");
      const mark = document.createElement("span");
      mark.className = "toy-territory-mark";
      mark.setAttribute("aria-hidden", "true");
      tile.append(mark);
      if (stars.has(index)) {
        const star = document.createElement("span");
        star.className = "toy-territory-star";
        star.setAttribute("aria-hidden", "true");
        star.textContent = "★";
        tile.append(star);
        tile.classList.add("toy-territory-tile--star");
      }
      tile.tabIndex = index === focused ? 0 : -1;
      tile.addEventListener("click", () => play(index));
      tile.addEventListener("focus", () => {
        cells[focused].tile.tabIndex = -1;
        focused = index;
        tile.tabIndex = 0;
      });
      tile.addEventListener("keydown", event => {
        const next = {
          ArrowUp: row > 0 ? index - side : index,
          ArrowDown: row < side - 1 ? index + side : index,
          ArrowLeft: column > 0 ? index - 1 : index,
          ArrowRight: column < side - 1 ? index + 1 : index
        };
        if (!Object.hasOwn(next, event.key)) return;
        event.preventDefault();
        cells[next[event.key]].tile.focus();
      });
      board.append(tile);

      const neighbors = [index - side, index + side];
      if (column > 0) neighbors.push(index - 1);
      if (column < side - 1) neighbors.push(index + 1);
      return { tile, mark, neighbors, position: `第 ${row + 1} 行第 ${column + 1} 列` };
    });

    function canClaim(index, player) {
      return grid[index] === null && cells[index].neighbors.some(neighbor => grid[neighbor] === player);
    }

    function render(message) {
      board.dataset.turn = turn;
      cells.forEach(({ tile, mark, position }, index) => {
        const owner = grid[index];
        const available = !finished && canClaim(index, turn);
        const value = stars.has(index) ? "星星格，2 分" : "普通格，1 分";
        const state = owner !== null ? `${names[owner]} 的地盘` : (available ? "可占领" : "空格");
        tile.dataset.player = owner ?? "";
        tile.classList.toggle("toy-territory-tile--fresh", index === latest);
        tile.setAttribute("aria-label", `${position}，${value}，${state}`);
        tile.setAttribute("aria-disabled", !available);
        mark.textContent = game.pieces[owner] ?? "";
      });
      update(turn, message, scores);
    }

    function play(index) {
      if (finished || !canClaim(index, turn)) return;
      grid[index] = turn;
      scores[turn] += stars.has(index) ? 2 : 1;
      latest = index;

      if (grid.every(owner => owner !== null)) {
        finished = true;
        if (scores[0] === scores[1]) {
          turn = null;
          render("这局平手！");
          return;
        }
        turn = scores[0] > scores[1] ? 0 : 1;
        render(`${names[turn]} 获胜！`);
        return;
      }

      const next = 1 - turn;
      if (!grid.some((_, cellIndex) => canClaim(cellIndex, next))) {
        render(`${names[next]} 无处可走，${names[turn]} 继续`);
        return;
      }
      turn = next;
      render(`轮到 ${names[turn]}`);
    }

    function reset() {
      grid.fill(null);
      grid[0] = 0;
      grid[size - 1] = 1;
      scores.fill(1);
      first = 1 - first;
      turn = first;
      latest = -1;
      finished = false;
      render(`轮到 ${names[turn]}`);
    }

    reset();
    return reset;
  }

  function createConnectFour(game, board, update) {
    const { rows, columns, pieceNames, streak } = game;
    const grid = Array.from({ length: rows }, () => Array(columns).fill(null));
    let first = 0;
    let turn = first;
    let moves = 0;
    let winningCells = [];
    let lastCell = [];
    let finished = false;

    const tiles = grid.map(row => row.map(() => {
      const tile = document.createElement("span");
      tile.className = "toy-slot";
      tile.setAttribute("aria-hidden", "true");
      return tile;
    }));

    const columnButtons = [];
    for (let column = 0; column < columns; column++) {
      const target = button("", "toy-column");
      const slotArrow = document.createElement("span");
      slotArrow.className = "toy-slot-arrow";
      slotArrow.setAttribute("aria-hidden", "true");
      slotArrow.textContent = "▾";
      target.append(slotArrow, ...tiles.map(row => row[column]));
      target.addEventListener("click", () => {
        const openRow = dropTarget(grid, column);
        if (openRow !== null) play(openRow, column);
      });
      board.append(target);
      columnButtons.push(target);
    }

    function render() {
      tiles.forEach((row, rowIndex) => row.forEach((tile, columnIndex) => {
        const owner = grid[rowIndex][columnIndex];
        tile.dataset.player = owner ?? "";
        tile.classList.toggle("toy-piece--winning", winningCells.some(([r, c]) => r === rowIndex && c === columnIndex));
        tile.classList.toggle("toy-piece--latest", lastCell[0] === rowIndex && lastCell[1] === columnIndex);
      }));

      columnButtons.forEach((target, column) => {
        const stack = grid.map(row => row[column]).filter(owner => owner !== null).reverse();
        const contents = stack.length ? `从下往上：${stack.map(owner => pieceNames[owner]).join("、")}` : "空列";
        target.setAttribute("aria-label", `第 ${column + 1} 列，${contents}`);
        target.setAttribute("aria-disabled", finished || stack.length === rows);
      });
    }

    function play(row, column) {
      if (finished || grid[row][column] !== null) return;
      grid[row][column] = turn;
      moves++;
      lastCell = [row, column];
      winningCells = findWinningLine(grid, row, column, streak);

      if (winningCells.length) {
        finished = true;
        update(turn, `${names[turn]} 获胜！`);
      } else if (moves === rows * columns) {
        finished = true;
        update(null, "这局平手！");
      } else {
        turn = 1 - turn;
        update(turn, `轮到 ${names[turn]}`);
      }
      render();
    }

    render();
    update(turn, `轮到 ${names[turn]}`);

    return () => {
      grid.forEach(row => row.fill(null));
      first = 1 - first;
      turn = first;
      moves = 0;
      winningCells = [];
      lastCell = [];
      finished = false;
      render();
      update(turn, `轮到 ${names[turn]}`);
    };
  }

  function createMemoryGame(board, update) {
    const tiles = Array.from({ length: cards.length * 2 }, (_, index) => {
      const tile = button("", "toy-card");
      const cover = document.createElement("span");
      cover.className = "toy-card-cover";
      cover.textContent = "✦";
      const picture = document.createElement("canvas");
      picture.width = 10;
      picture.height = 10;
      tile.append(cover, picture);
      cover.setAttribute("aria-hidden", "true");
      picture.setAttribute("aria-hidden", "true");
      tile.addEventListener("click", () => flip(index));
      board.append(tile);
      return { tile, ctx: picture.getContext("2d") };
    });

    let first = 1;
    let turn;
    let deck;
    let opened;
    let scores;
    let matched;
    let flipTimer;

    function render() {
      tiles.forEach(({ tile }, index) => {
        const owner = matched.get(index);
        const faceUp = owner !== undefined || opened.includes(index);
        tile.dataset.player = owner ?? "";
        tile.classList.toggle("toy-card--open", faceUp);
        tile.setAttribute("aria-disabled", faceUp || opened.length === 2);
        const face = faceUp ? `，${deck[index].name}` : "";
        const found = owner === undefined ? "" : `，${names[owner]} 已找到`;
        tile.setAttribute("aria-label", `第 ${index + 1} 张牌${face}${found}`);
      });
    }

    function flip(index) {
      if (matched.has(index) || opened.length === 2 || opened.includes(index)) return;
      opened.push(index);
      if (opened.length === 1) {
        update(turn, `${names[turn]} 再翻一张`, scores);
        render();
        return;
      }

      if (deck[opened[0]] === deck[opened[1]]) {
        opened.forEach(card => matched.set(card, turn));
        opened = [];
        scores[turn]++;
        if (matched.size === deck.length) {
          const winner = Math.sign(scores[0] - scores[1]);
          const player = winner === 1 ? 0 : 1;
          update(winner ? player : null, winner ? `${names[player]} 获胜！` : "这局平手！", scores);
        } else {
          update(turn, `${names[turn]} 找到一对，再来一次！`, scores);
        }
      } else {
        update(turn, `图案不同，下一轮是 ${names[1 - turn]}`, scores);
        flipTimer = setTimeout(() => {
          opened = [];
          turn = 1 - turn;
          update(turn, `轮到 ${names[turn]}`, scores);
          render();
        }, 1000);
      }
      render();
    }

    function reset() {
      clearTimeout(flipTimer);
      first = 1 - first;
      turn = first;
      deck = [...cards, ...cards];
      opened = [];
      scores = [0, 0];
      matched = new Map();
      for (let index = deck.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [deck[index], deck[swap]] = [deck[swap], deck[index]];
      }
      tiles.forEach(({ ctx }, index) => {
        ctx.clearRect(0, 0, 10, 10);
        ctx.fillStyle = deck[index].color;
        deck[index].art.forEach((row, y) => {
          [...row].forEach((pixel, x) => {
            if (pixel === "#") ctx.fillRect(x + 1, y + 2, 1, 1);
          });
        });
      });
      update(turn, `轮到 ${names[turn]}`, scores);
      render();
    }

    reset();
    return reset;
  }

  function createReactionGame(board, update) {
    const dialog = host.closest("dialog");
    const light = document.createElement("span");
    light.className = "toy-reaction-light";
    light.setAttribute("aria-hidden", "true");
    const start = button("开始", "toy-reaction-start");
    const pads = document.createElement("div");
    pads.className = "toy-reaction-pads";
    const keys = ["Q", "P"];
    const winningScore = 3;
    let phase;
    let scores;
    let signalTimer;

    const controls = keys.map((key, index) => {
      const pad = button("", "toy-reaction-pad");
      const keycap = document.createElement("kbd");
      keycap.textContent = key;
      pad.dataset.player = index;
      pad.append(names[index], keycap);
      pad.setAttribute("aria-label", `${names[index]} 抢拍（${key}）`);
      pad.setAttribute("aria-keyshortcuts", key);
      pad.addEventListener("pointerdown", event => {
        if (event.button === 0) react(index);
      });
      pad.addEventListener("click", event => {
        if (event.detail === 0) react(index);
      });
      pads.append(pad);
      return pad;
    });

    board.append(light, pads, start);

    function render(nextPhase, message, player = null) {
      phase = nextPhase;
      board.dataset.phase = nextPhase;
      light.textContent = nextPhase === "go" ? "ϟ" : "•";
      const playing = nextPhase === "wait" || nextPhase === "go";
      start.setAttribute("aria-disabled", playing || nextPhase === "won");
      if (playing) start.textContent = "本轮进行中";
      else if (nextPhase === "won") start.textContent = "本局结束";
      else start.textContent = scores.some(Boolean) ? "下一轮" : "开始";
      controls.forEach(control => control.setAttribute("aria-disabled", !playing));
      update(player, message, scores);
    }

    function reset() {
      clearTimeout(signalTimer);
      scores = [0, 0];
      render("idle", "等待开局");
    }

    function pause() {
      if (phase !== "wait" && phase !== "go") return;
      clearTimeout(signalTimer);
      render("idle", "本轮暂停");
    }

    function react(player) {
      if (!dialog.open || board.closest(".toy-panel").hidden) return;
      const early = phase === "wait";
      if (!early && phase !== "go") return;
      clearTimeout(signalTimer);
      const winner = early ? 1 - player : player;
      scores[winner]++;
      if (scores[winner] === winningScore) {
        render("won", `${names[winner]} 获胜！`, winner);
      } else {
        const message = early ? `${names[player]} 抢早了，${names[winner]} 得分` : `${names[winner]} 抢到了！`;
        render("point", message, winner);
      }
    }

    start.addEventListener("click", () => {
      if (phase === "wait" || phase === "go" || phase === "won") return;
      render("wait", "准备……");
      signalTimer = setTimeout(() => render("go", "现在！"), 900 + Math.random() * 1800);
    });

    dialog.addEventListener("keydown", event => {
      if (event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const player = keys.findIndex(key => event.code === `Key${key}`);
      if (player === -1 || (phase !== "wait" && phase !== "go")) return;
      event.preventDefault();
      react(player);
    });

    dialog.addEventListener("close", pause);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });
    reset();
    return { reset, pause };
  }

  const tabs = document.createElement("div");
  tabs.className = "toy-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "选择小游戏");
  host.append(tabs);

  const views = games.map(game => {
    const tab = button("", "toy-tab");
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = game.icon;
    tab.append(icon, document.createTextNode(game.title));
    tab.id = `toy-tab-${game.id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `toy-panel-${game.id}`);
    tabs.append(tab);

    const panel = document.createElement("div");
    panel.className = "toy-panel";
    panel.id = `toy-panel-${game.id}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    const onLeave = createGame(game, panel);
    host.append(panel);
    return { tab, panel, onLeave };
  });

  function selectGame(selected) {
    views.forEach(({ tab, panel, onLeave }, index) => {
      if (index !== selected && !panel.hidden) onLeave?.();
      tab.setAttribute("aria-selected", index === selected);
      tab.tabIndex = index === selected ? 0 : -1;
      panel.hidden = index !== selected;
    });
  }

  views.forEach(({ tab }, index) => {
    tab.addEventListener("click", () => selectGame(index));
    tab.addEventListener("keydown", event => {
      const targets = {
        ArrowLeft: (index + views.length - 1) % views.length,
        ArrowRight: (index + 1) % views.length,
        Home: 0,
        End: views.length - 1
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      selectGame(targets[event.key]);
      views[targets[event.key]].tab.focus();
    });
  });
  selectGame(0);
})();
