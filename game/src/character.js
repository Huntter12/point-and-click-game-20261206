// The Last Light of Gull Rock — the two characters.
// Wren, the new keeper, in her deep-red hooded cloak, readable by
// silhouette; and Old Maren, the retired keeper, seated by the stove in
// her grey shawl with her cane. Both are drawn procedurally: no assets.

// Wren walks: her cloak bobs and sways while state.walking is true, and
// she stands at state.wrenX, so the player sees her cross the room when
// a hotspot is clicked.
export function drawWren(ctx, state, t) {
  const bob = state.walking ? Math.abs(Math.sin(t * 10)) * 4 : 0;
  const sway = Math.sin(t * 1.4) * 1.5;
  const x = state.wrenX + sway;
  const feetY = 548 - bob;

  // Lantern light spilling from her hand.
  const lg = ctx.createRadialGradient(x + 62, feetY - 150, 4, x + 62, feetY - 150, 130);
  lg.addColorStop(0, 'rgba(255,196,110,0.30)');
  lg.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x - 80, feetY - 300, 300, 320);

  // Cloak: a deep-red hooded figure, readable by silhouette.
  ctx.fillStyle = '#6e2620';
  ctx.beginPath();
  ctx.moveTo(x - 46, feetY);
  ctx.quadraticCurveTo(x - 58, feetY - 120, x - 30, feetY - 190);
  ctx.lineTo(x + 30, feetY - 190);
  ctx.quadraticCurveTo(x + 58, feetY - 120, x + 46, feetY);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(30,8,6,0.55)';
  ctx.lineWidth = 3;
  for (const fx of [-28, -8, 12, 30]) {
    ctx.beginPath();
    ctx.moveTo(x + fx, feetY - 180);
    ctx.quadraticCurveTo(x + fx + 6, feetY - 90, x + fx - 2, feetY - 6);
    ctx.stroke();
  }
  // Hood and face in warm shadow.
  ctx.fillStyle = '#7a2c24';
  ctx.beginPath();
  ctx.arc(x, feetY - 208, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 4, feetY - 204, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,10,8,0.85)';
  ctx.beginPath();
  ctx.arc(x + 11, feetY - 207, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Hair strand.
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 226);
  ctx.quadraticCurveTo(x - 30, feetY - 200, x - 24, feetY - 178);
  ctx.stroke();
  // Arm reaching to the lantern.
  ctx.strokeStyle = '#6e2620';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 24, feetY - 168);
  ctx.quadraticCurveTo(x + 52, feetY - 150, x + 60, feetY - 128);
  ctx.stroke();
  // The hand lantern.
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(x + 50, feetY - 158, 22, 30);
  ctx.fillStyle = 'rgba(255,214,130,0.9)';
  ctx.fillRect(x + 53, feetY - 152, 16, 18);
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(x + 48, feetY - 162, 26, 5);

  // Soft shadow under her boots.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, 552, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Old Maren, seated on a stool by the stove, wrapped in a grey-blue
// shawl, her cane leaning on her knee. She sits still; her face turns
// toward Wren with a slow nod.
export function drawMaren(ctx, state, t) {
  const x = 835;
  const feetY = 548;
  const nod = Math.sin(t * 0.9) * 1.5;

  // Warm pool of stove light on her.
  const sg = ctx.createRadialGradient(x, feetY - 160, 6, x, feetY - 160, 150);
  sg.addColorStop(0, 'rgba(255,180,100,0.16)');
  sg.addColorStop(1, 'rgba(255,180,100,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x - 150, feetY - 320, 300, 330);

  // Stool.
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(x - 34, feetY - 96, 68, 12);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x - 28, feetY - 84, 10, 84);
  ctx.fillRect(x + 18, feetY - 84, 10, 84);

  // Shawl: a grey-blue seated figure, broad and still.
  ctx.fillStyle = '#3d4a5a';
  ctx.beginPath();
  ctx.moveTo(x - 52, feetY - 92);
  ctx.quadraticCurveTo(x - 62, feetY - 190, x - 32, feetY - 226);
  ctx.lineTo(x + 32, feetY - 226);
  ctx.quadraticCurveTo(x + 62, feetY - 190, x + 52, feetY - 92);
  ctx.closePath();
  ctx.fill();
  // Shawl folds and fringe.
  ctx.strokeStyle = 'rgba(16,22,32,0.6)';
  ctx.lineWidth = 3;
  for (const fx of [-30, -8, 14, 32]) {
    ctx.beginPath();
    ctx.moveTo(x + fx, feetY - 218);
    ctx.quadraticCurveTo(x + fx + 5, feetY - 150, x + fx - 2, feetY - 96);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const fx = x - 44 + i * 15;
    ctx.beginPath();
    ctx.moveTo(fx, feetY - 92);
    ctx.lineTo(fx + 3, feetY - 80);
    ctx.stroke();
  }
  // Grey hair in a bun, lined face.
  ctx.fillStyle = '#cfc8bc';
  ctx.beginPath();
  ctx.arc(x, feetY - 244 + nod, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8b0a2';
  ctx.beginPath();
  ctx.arc(x - 4, feetY - 266 + nod, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(x + 3, feetY - 242 + nod, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,14,10,0.85)';
  ctx.beginPath();
  ctx.arc(x + 9, feetY - 245 + nod, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Her cane, leaning on her knee.
  ctx.strokeStyle = '#6b4d1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 44, feetY - 200);
  ctx.lineTo(x + 62, feetY - 8);
  ctx.stroke();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 44, feetY - 202, 7, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 56, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}
