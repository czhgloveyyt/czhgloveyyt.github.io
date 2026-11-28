function drawBedsideLamp(ctx, isNight) {
  function rect(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  rect("#785943", 7, 30, 14, 2);
  rect("#b78a55", 9, 28, 10, 2);
  rect("#957049", 12, 16, 4, 13);
  rect("#edc68a", 13, 19, 1, 8);
  rect("#9c744c", 11, 2, 6, 3);
  rect("#d2a365", 12, 2, 4, 1);

  for (let row = 0; row < 13; row++) {
    const slope = Math.floor(row / 2);
    rect("#986849", 8 - slope, 5 + row, 12 + 2 * slope, 1);
    rect(isNight ? "#ffd384" : "#e6be90", 9 - slope, 5 + row, 10 + 2 * slope, 1);
    rect(isNight ? "#fff0ae" : "#f4d6aa", 11 - Math.floor(slope / 2), 5 + row, 3, 1);
    rect(isNight ? "#f5ad64" : "#d3a174", 16 + Math.floor(slope / 2), 5 + row, 2, 1);
  }
  rect(isNight ? "#fff5c8" : "#dab081", 3, 17, 22, 2);
  rect("#9b7048", 3, 19, 22, 1);
  rect("#aa8052", 21, 20, 1, 4);
  rect("#edc88c", 20, 24, 3, 2);
}

function drawMailbox(ctx) {
  function rect(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  rect("#754c3d45", 3, 31, 31, 3);
  rect("#724f40", 8, 25, 4, 7);
  rect("#724f40", 24, 25, 4, 7);
  rect("#b78554", 8, 25, 2, 5);
  rect("#b78554", 24, 25, 2, 5);
  rect("#424e47", 3, 9, 32, 18);
  rect("#424e47", 5, 7, 28, 3);
  rect("#536f65", 28, 10, 6, 16);
  rect("#779888", 4, 10, 24, 16);
  rect("#a3b79b", 6, 8, 26, 2);
  rect("#a5bb9e", 5, 10, 2, 15);
  rect("#bdd0ae", 6, 10, 20, 1);
  rect("#4f695b", 8, 12, 17, 5);
  rect("#3e4c44", 9, 13, 15, 2);
  rect("#eee1ba", 12, 10, 9, 4);
  rect("#fff1d0", 12, 10, 9, 1);
  rect("#c17e70", 16, 11, 2, 2);
  rect("#c48075", 14, 19, 2, 2);
  rect("#c48075", 17, 19, 2, 2);
  rect("#d2907d", 14, 20, 5, 2);
  rect("#d2907d", 15, 22, 3, 1);
  rect("#c48075", 16, 23, 1, 1);
  rect("#ddb47b", 31, 18, 2, 2);
}
