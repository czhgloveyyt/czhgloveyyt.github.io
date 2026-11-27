/* Native artwork for the 480 × 270 room canvas. */
function drawBedroom(ctx) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  // Rasterize straight edges in whole pixels, including the sloped quilt and floorboards.
  function polygon(points, color) {
    const ys = points.map(point => point[1]);
    const top = Math.min(...ys);
    const bottom = Math.max(...ys);
    ctx.fillStyle = color;
    for (let y = top; y < bottom; y++) {
      const intersections = [];
      const scan = y + .5;
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i];
        const [x2, y2] = points[(i + 1) % points.length];
        if ((y1 <= scan && y2 > scan) || (y2 <= scan && y1 > scan)) {
          intersections.push(x1 + (scan - y1) * (x2 - x1) / (y2 - y1));
        }
      }
      intersections.sort((a, b) => a - b);
      for (let i = 0; i < intersections.length; i += 2) {
        const left = Math.round(intersections[i]);
        ctx.fillRect(left, y, Math.round(intersections[i + 1]) - left, 1);
      }
    }
  }

  function line(x1, y1, x2, y2, color) {
    const dx = Math.abs(x2 - x1);
    const dy = -Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let error = dx + dy;
    ctx.fillStyle = color;
    for (;;) {
      ctx.fillRect(x1, y1, 1, 1);
      if (x1 === x2 && y1 === y2) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x1 += sx; }
      if (twice <= dx) { error += dx; y1 += sy; }
    }
  }

  let seed = 1725;
  function random(max) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  }

  const ink = '#513a32';
  const woodDark = '#754b39';
  const woodMid = '#a26a46';
  const woodLight = '#d69760';
  const cream = '#ffe6b9';

  // Faded sprigs printed on a ground of warm linen.
  rect(0, 0, 480, 156, '#e8c69e');
  for (let x = 0; x < 480; x += 14) {
    rect(x, 5, 2, 124, '#e4c098');
    rect(x + 3, 5, 1, 124, '#eccda6');
  }
  for (let row = 0; row < 7; row++) {
    for (let x = 5 + (row % 2) * 14; x < 479; x += 28) {
      const y = 12 + row * 19;
      rect(x, y + 2, 1, 4, '#cbae88');
      rect(x + 1, y + 1, 2, 1, '#c7ad85');
      rect(x - 2, y + 2, 2, 1, '#cbb08a');
      rect(x, y - 1, 2, 2, '#d8a98a');
      rect(x + 1, y - 1, 1, 1, '#f1d3af');
    }
  }
  rect(0, 0, 480, 3, '#956b50');
  rect(0, 3, 480, 2, '#c59871');
  rect(0, 5, 480, 1, '#f2d3a8');
  rect(0, 6, 480, 1, '#d2ac85');
  rect(0, 124, 480, 29, '#cc9e78');
  for (let x = 0; x < 480; x += 18) {
    rect(x, 127, 1, 24, '#aa805f');
    rect(x + 1, 127, 1, 24, '#dfb78d');
    rect(x + 9, 135 + random(8), 1, 3 + random(7), '#c2916b');
  }
  rect(0, 122, 480, 1, '#9a7659');
  rect(0, 123, 480, 2, '#ebc896');
  rect(0, 125, 480, 2, '#b48b6c');
  rect(0, 147, 480, 2, '#e7b888');
  rect(0, 149, 480, 2, '#936951');
  rect(0, 151, 480, 2, '#745643');

  // Brass-tacked title plaque and the short cord that hangs it from the trim.
  line(240, 6, 226, 10, '#8d6350');
  line(240, 6, 254, 10, '#8d6350');
  rect(239, 6, 3, 2, '#744e39');
  rect(240, 6, 1, 1, '#e1b57c');
  polygon([[178,10],[304,10],[304,12],[307,12],[307,31],[304,31],[304,33],[178,33],[178,31],[175,31],[175,12],[178,12]], '#c19b78');
  polygon([[177,9],[303,9],[303,11],[306,11],[306,30],[303,30],[303,32],[177,32],[177,30],[174,30],[174,11],[177,11]], ink);
  rect(177, 10, 126, 21, '#bc8e58');
  rect(175, 12, 130, 17, '#bc8e58');
  rect(179, 10, 122, 1, '#e9bf83');
  rect(179, 30, 122, 1, '#94633f');
  rect(180, 12, 120, 17, '#7c5040');
  rect(181, 12, 118, 1, '#8d5c46');
  rect(181, 28, 118, 1, '#684639');
  for (const x of [176, 302]) {
    rect(x, 19, 2, 2, '#744d38');
    rect(x, 19, 1, 1, '#f4ca87');
  }

  // Planks grow deeper towards the viewer, and each course has its own stagger.
  const rows = [153, 163, 176, 191, 208, 229, 254, 270];
  const plankColors = ['#bb865e', '#c48e62', '#bd885e', '#c08b63', '#c99265', '#bc8561', '#c9946e'];
  for (let row = 0; row < rows.length - 1; row++) {
    const top = rows[row];
    const height = rows[row + 1] - top;
    const plankWidth = 64 + row * 12;
    for (let x = -((row * 47) % plankWidth) - plankWidth; x < 480; x += plankWidth) {
      const slope = Math.round((x - 240) / 80);
      polygon([[x, top], [x + plankWidth, top], [x + plankWidth + slope + 1, top + height], [x + slope, top + height]], plankColors[random(plankColors.length)]);
      line(x, top + 1, x + slope, top + height - 1, '#a57251');
      line(x + 1, top + 1, x + slope + 1, top + height - 2, '#d4a374');
      for (let grain = 0; grain < 3 + row; grain++) {
        const grainX = x + 4 + random(plankWidth - 22);
        const grainY = top + 2 + random(height - 4);
        const width = 3 + random(19);
        rect(grainX, grainY, width, 1, grain % 2 ? '#cfa078' : '#b2805c');
        if (grain % 3 === 0) rect(grainX + width, grainY - 1, 3, 1, '#b2805c');
      }
    }
    rect(0, top, 480, 1, '#966c51');
    rect(0, top + 1, 480, 1, '#d4a477');
  }
  // Four panes of sunset on the floor, interrupted by the window sash.
  polygon([[32,153],[67,153],[150,195],[107,195]], 'rgba(255,222,152,.26)');
  polygon([[73,153],[107,153],[196,195],[156,195]], 'rgba(255,222,152,.25)');
  polygon([[115,199],[157,199],[235,238],[185,238]], 'rgba(255,216,139,.23)');
  polygon([[164,199],[204,199],[281,238],[240,238]], 'rgba(255,216,139,.22)');

  // The handwoven, terracotta bedside rug.
  polygon([[16,184],[131,184],[154,219],[1,219]], '#92674f');
  polygon([[16,183],[130,183],[152,216],[2,216]], '#955e4c');
  polygon([[18,185],[129,185],[148,214],[6,214]], '#c78b69');
  polygon([[19,187],[127,187],[143,211],[9,211]], '#a96e58');
  for (let i = 0; i < 29; i++) {
    const x = 4 + i * 5;
    rect(x, 216, 2, 2 + (i % 3), '#d6ae82');
    rect(x + 1, 216, 1, 2, '#edca93');
  }
  for (let i = 0; i < 11; i++) {
    const x = 16 + i * 12;
    line(x, 207, x + 5, 210, '#deac80');
    line(x + 5, 210, x + 10, 207, '#deac80');
    rect(x + 4, 206, 3, 1, '#eac28f');
  }

  // Broad casement with layered sky and distant woods.
  rect(20, 19, 112, 76, '#b19575');
  rect(18, 16, 112, 77, ink);
  rect(20, 18, 108, 73, woodMid);
  rect(22, 20, 104, 69, '#e3b17b');
  rect(24, 22, 100, 65, '#83583f');
  rect(26, 24, 96, 60, '#a4afb2');
  rect(26, 36, 96, 48, '#c7b9ae');
  rect(26, 44, 96, 40, '#e3bca4');
  rect(26, 52, 96, 32, '#f3c899');
  rect(26, 59, 96, 25, '#f5d497');
  polygon([[81,42],[88,42],[88,43],[91,43],[91,45],[93,45],[93,49],[94,49],[94,53],[92,53],[92,57],[89,57],[89,59],[80,59],[80,57],[77,57],[77,55],[75,55],[75,48],[76,48],[76,45],[78,45],[78,43],[81,43]], '#ffe8ad');
  const clouds = [[28,37,18],[37,34,15],[44,38,19],[64,28,13],[94,35,12],[103,33,17],[52,51,14],[29,53,9],[81,53,21]];
  for (const [x,y,w] of clouds) {
    rect(x,y,w,2,'#efd2bc');
    rect(x+2,y-1,Math.max(3,w-6),1,'#f8dfbc');
  }
  polygon([[26,70],[26,64],[35,63],[41,60],[48,59],[56,62],[64,63],[74,59],[81,58],[87,55],[93,56],[103,60],[116,54],[122,53],[122,84],[26,84]], '#ad9a85');
  polygon([[26,68],[39,65],[51,69],[60,67],[66,68],[76,65],[88,68],[94,65],[103,64],[109,62],[116,64],[122,62],[122,84],[26,84]], '#89927d');
  polygon([[26,74],[38,71],[54,74],[67,71],[83,74],[97,70],[110,70],[122,66],[122,84],[26,84]], '#6f806e');
  for (let x = 27; x < 122; x += 3) {
    const y = 74 + random(6);
    rect(x, y, 2, 84 - y, '#5f7466');
    rect(x - 1, y + 3, 4, 81 - y, '#5f7466');
  }
  rect(69, 23, 5, 62, woodDark);
  rect(69, 23, 2, 62, '#d4a774');
  rect(25, 51, 97, 4, woodDark);
  rect(25, 51, 97, 1, '#e7b980');
  rect(24, 84, 100, 3, '#efd09a');
  rect(15, 90, 119, 4, ink);
  rect(15, 89, 119, 2, '#dfae75');
  rect(19, 94, 111, 2, '#9e7556');

  // Tied linen curtains, with warm highlights on left-facing pleats.
  function curtain(right) {
    function xy(x, y) { return [right ? 147 - x : x, y]; }
    function fabric(points, color) { polygon(points.map(([x,y]) => xy(x,y)), color); }
    fabric([[14,16],[42,16],[42,22],[38,25],[37,30],[34,33],[34,38],[31,42],[30,47],[27,52],[25,57],[26,65],[29,73],[32,81],[33,88],[28,88],[28,90],[20,89],[16,91],[12,89],[13,75],[16,58],[14,55]], '#73574a');
    fabric([[16,16],[40,16],[40,21],[36,26],[35,31],[32,36],[31,40],[28,46],[26,50],[23,56],[24,65],[26,73],[30,83],[31,86],[26,87],[22,86],[17,88],[14,88],[15,74],[18,59],[16,54]], '#ba7d6c');
    fabric([[17,17],[22,17],[22,29],[20,40],[20,50],[18,54],[17,46]], '#d79d83');
    fabric([[25,17],[31,17],[30,23],[27,29],[26,35],[23,43],[22,49],[20,53],[21,38]], '#dba78c');
    fabric([[35,17],[38,17],[34,24],[32,30],[30,30],[32,23]], '#e3b296');
    fabric([[18,59],[21,58],[20,71],[19,80],[18,85],[16,86]], '#dfa68d');
    fabric([[22,61],[24,69],[26,76],[28,85],[25,86],[23,78]], '#d2947c');
    fabric([[15,54],[25,54],[26,56],[24,59],[16,58]], '#8d6549');
    fabric([[16,54],[25,54],[24,56],[16,56]], '#e9bf7e');
    const [x,y] = xy(24,59);
    rect(x,y,1,5,'#a1784c'); rect(x-1,y+4,3,3,'#e4b77b');
  }
  curtain(false);
  curtain(true);
  rect(11, 13, 127, 2, ink);
  rect(14, 12, 121, 1, '#b0855f');
  rect(10,12,3,4,'#a87951'); rect(136,12,3,4,'#a87951');
  for (const x of [17,24,31,38,109,116,123,130]) rect(x,14,2,4,'#b8a078');

  // Two tiny sill plants, one in glazed ceramic and one in a clay cup.
  function succulent(x, y, tall) {
    const height = tall ? 8 : 5;
    rect(x+3,y-height-3,1,height+3,'#556e54');
    rect(x+1,y-height,2,3,'#748561');
    rect(x-1,y-height-1,3,2,'#87936a');
    rect(x+4,y-height-1,3,2,'#607655');
    rect(x+6,y-height-3,2,3,'#89986a');
    rect(x+2,y-4,2,2,'#537455'); rect(x+4,y-3,3,2,'#82955f');
    rect(x,y,8,2,tall ? '#6d7964' : '#ad6d50');
    rect(x+1,y+2,6,4,tall ? '#91a18b' : '#cb8a61');
    rect(x+1,y+5,6,1,woodDark);
    rect(x+2,y+1,2,4,tall ? '#bec3a1' : '#e1ab78');
  }
  succulent(39,83,true);
  succulent(48,84,false);

  // Bedside table and pleated lamp.
  rect(119,154,25,4,'#a27759');
  rect(124,139,3,16,woodDark); rect(139,139,3,17,woodDark);
  rect(121,136,23,12,ink); rect(123,138,19,8,'#a6704d');
  rect(123,138,18,1,'#dca675'); rect(132,141,3,2,'#f0c487');
  rect(118,133,27,4,woodDark); rect(119,133,25,2,'#e1b27d');
  rect(126,130,12,3,'#82664e'); rect(128,129,8,2,'#ca9d64');
  rect(131,119,3,11,'#8c754f'); rect(131,120,1,8,'#eed09a');
  polygon([[127,106],[136,106],[142,117],[142,120],[121,120],[121,117]], '#a17452');
  polygon([[128,106],[135,106],[140,117],[123,117]], '#f1c888');
  polygon([[129,107],[131,107],[129,117],[126,117]], '#ffdeb0');
  polygon([[134,107],[135,107],[138,117],[135,117]], '#dfaf75');
  rect(122,117,18,2,'#ffe2ab'); rect(128,104,7,2,'#ad8558');

  // Carved headboard and solid, turned corner posts.
  polygon([[12,184],[126,177],[146,191],[144,197],[27,201],[9,197]], 'rgba(83,57,43,.29)');
  rect(22,111,97,45,ink);
  rect(24,111,93,39,woodMid);
  rect(27,109,87,4,woodDark);
  rect(29,109,83,2,'#d59863');
  rect(27,115,87,3,'#d2935c');
  rect(29,120,83,19,'#83573f');
  for (let x = 31; x < 111; x += 10) {
    rect(x,121,8,18,'#ae7850'); rect(x+1,122,1,13,'#c08a59');
  }
  function post(x,y,height) {
    rect(x+1,y+1,5,2,ink); rect(x,y+3,7,4,ink); rect(x+1,y+7,5,height-7,ink);
    rect(x+1,y+3,5,2,woodLight); rect(x+2,y+5,3,2,'#bd8556');
    rect(x+2,y+8,2,height-9,'#bd8556'); rect(x,y+9,7,2,woodDark);
  }
  post(19,104,51);
  post(114,104,53);

  // Mattress, linen sheet and two individual pillows.
  polygon([[25,132],[115,132],[138,177],[138,186],[8,186],[8,177]], ink);
  polygon([[26,132],[114,132],[135,177],[10,177]], '#e7cca3');
  polygon([[11,176],[135,176],[135,183],[10,183]], '#c5a788');
  function pillow(x, y, width, blush) {
    const w = width;
    polygon([[x+4,y],[x+w-4,y],[x+w-2,y+2],[x+w,y+2],[x+w+2,y+11],[x+w,y+13],[x+1,y+13],[x-2,y+11],[x,y+3],[x+4,y+3]], blush ? '#ad8270' : '#b59676');
    polygon([[x+5,y],[x+w-5,y],[x+w-1,y+3],[x+w,y+10],[x+w-2,y+11],[x+2,y+11],[x,y+9],[x+2,y+3],[x+5,y+3]], blush ? '#dfaf93' : '#f4dfb7');
    rect(x+5,y+2,w-13,1,blush ? '#eec3a8' : '#fff1ce');
    rect(x+5,y+3,4,1,blush ? '#eec3a8' : '#fff1ce');
    rect(x+2,y+9,5,1,blush ? '#bf917c' : '#d6bd96');
    rect(x+w-10,y+9,7,1,blush ? '#c99b81' : '#dfc9a1');
    rect(x+w-5,y+4,1,2,blush ? '#e9bea0' : '#ead2aa');
  }
  pillow(30,126,36,false);
  pillow(73,126,36,true);
  polygon([[24,139],[117,139],[120,146],[21,146]], '#fff0cf');

  // Piece the quilt on a perspective grid so borders and embroidered motifs follow its drape.
  const quiltRows = [143,151,159,168,177];
  const leftEdges = [22,19,16,13,10];
  const rightEdges = [118,122,127,131,135];
  const patches = [
    ['#8f9a72','#b1ae80','#839775','#a2a47a','#b2af84','#92a07d'],
    ['#b4ac7c','#889b78','#c5b788','#93a07c','#a0a67c','#aeb18a'],
    ['#849777','#aeb18a','#9aa47b','#b6af82','#839875','#b6af83'],
    ['#b6ad7f','#97a17a','#b2ad80','#8e9d78','#b5b084','#8c9b76']
  ];
  function quiltX(row, column) {
    return leftEdges[row] + Math.round((rightEdges[row] - leftEdges[row]) * column / 6);
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const top = quiltRows[row], bottom = quiltRows[row+1];
      const x1 = quiltX(row,col), x2 = quiltX(row,col+1);
      const x3 = quiltX(row+1,col+1), x4 = quiltX(row+1,col);
      polygon([[x1,top],[x2,top],[x3,bottom],[x4,bottom]],patches[row][col]);
      line(x1,top,x4,bottom-1,'#7f8b69');
      if ((row + col) % 3 === 0) {
        const mx = Math.floor((x1+x2+x3+x4)/4), my = top+4;
        rect(mx-2,my,5,1,'#d2c59b'); rect(mx,my-1,1,3,'#e1cea4');
        rect(mx+2,my+1,2,1,'#738561');
      } else {
        for (let x=x1+3; x<x2-1; x+=5) rect(x,top+1,2,1,'#c2be94');
      }
    }
  }
  polygon([[22,140],[117,140],[120,145],[21,145]], '#c9c39b');
  line(23,140,117,140,'#f7e5bd');
  line(21,144,118,144,'#a6a17d');
  rect(10,177,125,7,'#78886a');
  for (let x=13; x<134; x+=11) {
    rect(x,178,3,4,'#899574'); rect(x+3,178,1,3,'#a6a784');
    rect(x+7,182,2,1,'#c1b994');
  }
  rect(11,183,124,2,'#dad0aa');

  // Low foot rail and ornamental wood grain, with floor visible between the legs.
  rect(8,184,130,9,ink);
  rect(10,185,125,6,'#a16e4c');
  rect(11,185,123,2,'#ce955f');
  rect(17,189,53,1,'#ae7951');
  rect(79,189,45,1,'#8f6145');
  post(7,178,22);
  post(133,178,22);
  ctx.restore();
}
