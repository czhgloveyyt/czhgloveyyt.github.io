function drawToyPile(ctx) {
  function rect(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function blocks(color, shapes) {
    for (const [x, y, width, height] of shapes) rect(color, x, y, width, height);
  }

  const ink = "#594435";
  const cream = "#f4d9a8";

  blocks("#65433343", [[4, 33, 62, 4], [13, 37, 56, 2], [54, 30, 24, 5]]);

  // An open wooden tray holds a felt rabbit and two small building blocks.
  blocks(ink, [[17, 17, 40, 15], [18, 15, 38, 3], [56, 19, 3, 11], [19, 31, 37, 3]]);
  rect("#a16d49", 18, 18, 39, 12);
  rect("#e2ab70", 19, 16, 35, 4);
  rect("#73523d", 21, 19, 32, 7);
  rect("#a77750", 22, 19, 29, 2);

  blocks(ink, [[28, 6, 5, 12], [34, 3, 5, 14], [27, 13, 14, 9], [25, 15, 17, 6]]);
  blocks("#d7b58d", [[29, 7, 3, 8], [35, 4, 3, 10], [28, 14, 12, 7], [26, 16, 15, 4]]);
  blocks("#f1d4ad", [[29, 8, 1, 6], [35, 5, 1, 7], [29, 14, 8, 2], [28, 17, 6, 3]]);
  blocks("#c58f86", [[30, 9, 1, 4], [36, 6, 1, 5], [34, 19, 2, 1]]);
  blocks("#694e42", [[30, 17, 1, 1], [37, 17, 1, 1]]);

  rect(ink, 42, 13, 10, 10);
  rect("#a4a67d", 43, 14, 8, 8);
  rect("#c4c59a", 43, 14, 8, 2);
  rect("#7c845f", 49, 16, 2, 6);
  rect(ink, 46, 9, 9, 8);
  rect("#d48d70", 47, 10, 7, 6);
  rect("#efaf82", 47, 10, 7, 1);
  rect("#aa6658", 52, 11, 2, 5);

  rect(ink, 18, 23, 40, 10);
  rect("#bd8859", 19, 24, 38, 8);
  rect("#eaba81", 19, 24, 37, 2);
  rect("#a47150", 20, 29, 36, 2);
  blocks("#e1aa74", [[21, 27, 7, 1], [33, 30, 7, 1], [46, 27, 8, 1]]);
  rect("#674d3b", 32, 27, 9, 4);
  rect("#e5ba82", 33, 28, 7, 2);

  // Teal gamepad, painted with a cross pad and two colored action buttons.
  blocks(ink, [[3, 26, 24, 10], [6, 24, 19, 5], [2, 31, 7, 7], [22, 30, 8, 7]]);
  blocks("#658681", [[4, 27, 22, 7], [7, 25, 17, 4], [3, 32, 5, 4], [23, 31, 6, 5]]);
  blocks("#a9bba8", [[7, 25, 16, 1], [4, 27, 3, 2], [24, 27, 2, 2]]);
  blocks("#455957", [[7, 29, 7, 2], [10, 27, 2, 6], [15, 31, 3, 1]]);
  blocks("#e1ae77", [[20, 28, 2, 2], [21, 27, 1, 1]]);
  blocks("#d78f84", [[24, 30, 2, 2], [25, 29, 1, 1]]);

  // A pocket board and a die lean against the right of the tray.
  blocks(ink, [[58, 21, 17, 13], [57, 23, 19, 9]]);
  blocks("#b57e5a", [[59, 22, 15, 11], [58, 24, 17, 7]]);
  rect(cream, 60, 23, 13, 9);
  blocks("#9c6953", [[61, 24, 3, 2], [67, 24, 3, 2], [64, 26, 3, 2], [70, 26, 2, 2], [61, 28, 3, 2], [67, 28, 3, 2]]);
  blocks(ink, [[54, 30, 9, 8], [55, 29, 7, 1]]);
  blocks("#d5886c", [[55, 30, 7, 7], [56, 29, 5, 1]]);
  rect("#efad88", 55, 30, 7, 1);
  blocks("#fff0ce", [[56, 32, 1, 1], [58, 33, 1, 1], [60, 35, 1, 1]]);
}
