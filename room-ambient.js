function startRoomAnimation(canvas) {
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const birds = [0, 1, 2];
  const motes = [
    [111, 200, 1], [130, 189, 4], [147, 209, 2], [165, 224, 5],
    [182, 212, 3], [197, 228, 7], [224, 231, 4], [233, 201, 2]
  ];
  let elapsed = 0;
  let lastFrame;
  let request;

  function rect(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function drawArcade(seconds) {
    const loop = seconds % 4;
    const step = Math.floor(seconds * 7) % 2;
    const jump = Math.max(0, Math.min(1, (loop - 1.05) / 1.35));
    const x = 173 + Math.floor(Math.min(loop / 2.9, 1) * 17);
    const y = 101 - Math.round(6 * Math.sin(jump * Math.PI) + 2 * jump);

    rect("#558487", 171, 92, 23, 21);
    rect("#395865", 171, 92, 23, 5);
    for (const heart of [172, 176, 180]) {
      rect("#e28d78", heart, 93, 3, 1);
      rect("#e28d78", heart + 1, 94, 1, 1);
    }
    rect("#f2d388", 188, 94, 1, 1);
    rect("#adc3b1", 172, 99, 3, 1);
    rect("#98b5a4", 190, 100, 3, 1);
    for (let column = 171; column < 194; column++) {
      const ridge = Math.min(Math.abs(column - 176), Math.abs(column - 186));
      const top = 102 + Math.min(5, ridge);
      rect("#6fa19b", column, top, 1, 110 - top);
    }
    for (const [left, top, width] of [[171, 109, 11], [185, 107, 9]]) {
      rect("#62544c", left, top, width, 113 - top);
      rect("#b5c486", left, top, width, 1);
      rect("#8c755c", left + 1, top + 2, 3, 1);
      rect("#8c755c", left + 5, top + 3, 3, 1);
    }

    const coins = [[184, 101, 1.75], [188, 98, 2.25], [191, 102, 2.9]];
    const collected = coins.filter(([, , time]) => loop >= time).length;
    const score = [
      ["11", "11", "11"], ["01", "01", "01"],
      ["11", "01", "10"], ["11", "01", "11"]
    ][collected];
    score.forEach((row, rowIndex) => {
      if (row[0] === "1") rect("#c5d8c1", 191, 93 + rowIndex, 1, 1);
      if (row[1] === "1") rect("#c5d8c1", 192, 93 + rowIndex, 1, 1);
    });
    for (const [left, top, collectedAt] of coins) {
      if (loop >= collectedAt) continue;
      rect("#bc8d53", left, top, 2, 3);
      rect(step ? "#ffe5ab" : "#f6c879", left, top, 1, 3);
      if (step) rect("#f4ca6d", left + 1, top + 1, 1, 1);
    }
    rect("#4e4b54", x, y + 1, 4, 6);
    rect("#e78673", x, y, 4, 2);
    rect("#f39e7f", x + 1, y, 3, 1);
    rect("#f4d39a", x + 2, y + 2, 2, 2);
    rect("#9dc1b8", x + 1, y + 4, 2, 2);
    rect("#3b4e58", x + step, y + 7, 3, 1);
  }

  function drawRoom(seconds) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawArcade(seconds);
    ctx.save();
    ctx.beginPath();
    ctx.rect(43, 24, 26, 27);
    ctx.rect(74, 24, 29, 27);
    ctx.clip();
    for (const bird of birds) {
      const progress = (seconds * 6 + bird * 9 + 46) % 112;
      const x = Math.floor(9 + progress);
      const y = 37 + bird * 4 - Math.floor(progress / 14);
      const wing = Math.floor(seconds * 6 + bird) % 2 ? -1 : 1;
      rect("#877b75", x, y, 1, 1);
      rect("#877b75", x - 2, y + wing, 2, 1);
      rect("#877b75", x + 1, y + wing, 2, 1);
    }
    ctx.restore();

    for (const [startX, startY, phase] of motes) {
      const opacity = 0.13 + 0.15 * (1 + Math.sin(seconds * 1.3 + phase)) / 2;
      const x = startX + Math.round(6 * Math.sin(seconds * 0.42 + phase));
      const y = startY + Math.round(4 * Math.sin(seconds * 0.55 + phase));
      ctx.globalAlpha = opacity;
      rect("#ffe6a9", x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (lastFrame === undefined) lastFrame = now;
    const delta = now - lastFrame;
    if (delta >= 70) {
      elapsed += delta / 1000;
      lastFrame = now;
      drawRoom(elapsed);
    }
    request = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    cancelAnimationFrame(request);
    lastFrame = undefined;
    if (!reducedMotion.matches && !document.hidden) {
      request = requestAnimationFrame(animate);
    }
  }

  drawRoom(elapsed);
  reducedMotion.addEventListener("change", syncAnimation);
  document.addEventListener("visibilitychange", syncAnimation);
  syncAnimation();
}
