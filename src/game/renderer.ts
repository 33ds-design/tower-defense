import type { GameState, DragDeploy } from "./types";
import { TILE_SIZE, ENEMY_STATS, TOWER_STATS, GROUND_UNIT_STATS } from "./config";
import { pixelToTile, canPlaceTower, canPlaceGroundUnit } from "./map";

const C = {
  PATH: "#3a3028", PATH_EDGE: "#4a3f35",
  GRASS: "#2d3a1f", GRASS_ALT: "#324222",
  BLOCKED: "#1a1a1a", GRID_LINE: "rgba(255,255,255,0.03)",
  SPAWN: "rgba(0,255,136,0.15)", BASE: "rgba(255,51,85,0.15)",
};

export function render(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  dragRef?: React.MutableRefObject<DragDeploy | null>
): void {
  const W = state.cols * state.tileSize;
  const H = state.rows * state.tileSize;
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, state);
  drawPath(ctx, state);
  drawTiles(ctx, state);
  drawDragHighlight(ctx, state, dragRef);
  drawSpawnBase(ctx, state);
  drawGroundUnits(ctx, state);
  drawTowers(ctx, state);
  drawEnemies(ctx, state);
  drawProjectiles(ctx, state);
  drawDragGhost(ctx, dragRef);
  drawSelectionHint(ctx, state);
}

function drawBackground(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = "#111a0a";
  ctx.fillRect(0, 0, state.cols * TILE_SIZE, state.rows * TILE_SIZE);
}

function drawPath(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (let r = 0; r < state.rows; r++)
    for (let c = 0; c < state.cols; c++)
      if (state.map[r][c] === 0) {
        ctx.fillStyle = C.PATH;
        ctx.fillRect(c*TILE_SIZE, r*TILE_SIZE, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = C.PATH_EDGE; ctx.lineWidth = 1;
        ctx.strokeRect(c*TILE_SIZE, r*TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
}

function drawTiles(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (let r = 0; r < state.rows; r++)
    for (let c = 0; c < state.cols; c++) {
      const x = c*TILE_SIZE, y = r*TILE_SIZE;
      if (state.map[r][c] === 1) {
        ctx.fillStyle = (r+c)%2===0 ? C.GRASS : C.GRASS_ALT;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      } else if (state.map[r][c] === 2) {
        ctx.fillStyle = C.BLOCKED; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#333"; ctx.fillRect(x+8, y+8, TILE_SIZE-16, TILE_SIZE-16);
      }
    }
  ctx.strokeStyle = C.GRID_LINE; ctx.lineWidth = 0.5;
  for (let r = 0; r <= state.rows; r++) { ctx.beginPath(); ctx.moveTo(0,r*TILE_SIZE); ctx.lineTo(state.cols*TILE_SIZE,r*TILE_SIZE); ctx.stroke(); }
  for (let c = 0; c <= state.cols; c++) { ctx.beginPath(); ctx.moveTo(c*TILE_SIZE,0); ctx.lineTo(c*TILE_SIZE,state.rows*TILE_SIZE); ctx.stroke(); }
}

function drawDragHighlight(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  dragRef?: React.MutableRefObject<DragDeploy | null>
): void {
  const drag = dragRef?.current;
  if (!drag) return;

  const { col, row } = pixelToTile(drag.mouseX, drag.mouseY);
  const isValid = drag.isTower
    ? canPlaceTower(state, col, row)
    : canPlaceGroundUnit(state, col, row);

  const x = col * TILE_SIZE, y = row * TILE_SIZE;

  ctx.save();
  ctx.globalAlpha = 0.35;
  if (isValid) {
    ctx.fillStyle = "rgba(0,255,136,0.4)";
    ctx.strokeStyle = "#00ff88";
  } else {
    ctx.fillStyle = "rgba(255,51,85,0.3)";
    ctx.strokeStyle = "#ff3355";
  }
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
  ctx.restore();
}

function drawDragGhost(
  ctx: CanvasRenderingContext2D,
  dragRef?: React.MutableRefObject<DragDeploy | null>
): void {
  const drag = dragRef?.current;
  if (!drag) return;

  const { mouseX: cx, mouseY: cy, range, isTower, color } = drag;

  // 范围圈
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, range, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 幽灵单位
  ctx.save();
  ctx.globalAlpha = 0.7;
  if (isTower) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 14);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 14);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(cx - 14, cy - 14, 28, 28);
    ctx.fillStyle = color;
    ctx.fillRect(cx - 10, cy - 10, 20, 20);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 10, cy - 10, 20, 20);
  }
  ctx.restore();
}

function drawSpawnBase(ctx: CanvasRenderingContext2D, state: GameState): void {
  const s=state.waypoints[0], b=state.waypoints[state.waypoints.length-1];
  ctx.fillStyle=C.SPAWN; ctx.fillRect(s.x-TILE_SIZE/2,s.y-TILE_SIZE/2,TILE_SIZE,TILE_SIZE);
  ctx.fillStyle="#00ff88"; ctx.font="bold 20px monospace"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("▶",s.x,s.y);
  ctx.fillStyle=C.BASE; ctx.fillRect(b.x-TILE_SIZE/2,b.y-TILE_SIZE/2,TILE_SIZE,TILE_SIZE);
  ctx.fillStyle="#ff3355"; ctx.fillText("🏠",b.x,b.y);
}

function drawGroundUnits(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const unit of state.groundUnits) {
    if (unit.hp<=0) continue;
    const s=GROUND_UNIT_STATS[unit.type], {x,y}=unit.position;
    ctx.fillStyle="rgba(0,0,0,0.5)"; ctx.fillRect(x-20,y-20,40,40);
    ctx.fillStyle=s.color; ctx.fillRect(x-14,y-14,28,28);
    ctx.strokeStyle=unit.blockedEnemies.length>0?"#ffaa00":"#fff"; ctx.lineWidth=unit.blockedEnemies.length>0?2:1;
    ctx.strokeRect(x-14,y-14,28,28);
    drawHpBar(ctx,x,y-24,30,4,unit.hp,unit.maxHp);
    if(unit.blockedEnemies.length>0){ctx.fillStyle="#ffaa00";ctx.font="10px monospace";ctx.textAlign="center";ctx.fillText("⚔",x,y-30);}
    if(unit.blockCount>1){
      ctx.fillStyle="#aaa";ctx.font="9px monospace";ctx.textAlign="right";
      ctx.fillText(`${unit.blockedEnemies.length}/${unit.blockCount}`,x+18,y-18);
    }
  }
}

function drawTowers(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const tower of state.towers) {
    if (tower.hp<=0) continue;
    const {x,y}=tower.position, s=TOWER_STATS[tower.type];
    ctx.fillStyle="rgba(0,0,0,0.4)"; ctx.fillRect(x-20,y-20,40,40);
    if(tower.type==="healer"){
      ctx.fillStyle=s.color;
      ctx.fillRect(x-6,y-18,12,36);
      ctx.fillRect(x-18,y-6,36,12);
      ctx.strokeStyle="rgba(68,255,136,0.15)"; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(x,y,tower.range,0,Math.PI*2); ctx.stroke();
    } else {
      ctx.fillStyle=s.color;
      ctx.beginPath(); ctx.moveTo(x,y-16); ctx.lineTo(x+14,y); ctx.lineTo(x,y+16); ctx.lineTo(x-14,y); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill();
    const hpR=tower.hp/tower.maxHp;
    if(hpR<1) drawHpBar(ctx,x,y-24,28,3,tower.hp,tower.maxHp);
  }
}

function drawEnemies(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const enemy of state.enemies) {
    if(!enemy.alive) continue;
    const s=ENEMY_STATS[enemy.type], {x,y}=enemy.position, r=s.radius;
    if(enemy.attackRange>0){
      ctx.strokeStyle="rgba(255,102,170,0.3)"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.arc(x,y,enemy.attackRange,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
    }
    if(enemy.slowTimer>0){ctx.strokeStyle="rgba(68,204,255,0.6)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+4,0,Math.PI*2);ctx.stroke();}
    ctx.fillStyle=s.color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#000"; ctx.lineWidth=1; ctx.stroke();
    const bw=r*2+4, bh=4, by=y-r-8, hpR=enemy.hp/enemy.maxHp;
    ctx.fillStyle="#333"; ctx.fillRect(x-bw/2,by,bw,bh);
    ctx.fillStyle=hpR>0.5?"#00ff88":hpR>0.25?"#ffaa00":"#ff3355"; ctx.fillRect(x-bw/2,by,bw*hpR,bh);
  }
}

function drawProjectiles(ctx: CanvasRenderingContext2D, state: GameState): void {
  for(const p of state.projectiles){ctx.fillStyle=p.splash>0?"#ff6644":p.slow>0?"#88ddff":"#ffdd44";ctx.beginPath();ctx.arc(p.position.x,p.position.y,3,0,Math.PI*2);ctx.fill();}
}

function drawSelectionHint(ctx: CanvasRenderingContext2D, state: GameState): void {
  const selT=state.selectedTowerType, selG=state.selectedGroundType;
  if(!selT&&!selG) return;

  let label="",color="#fff";
  if(selT){
    const s=TOWER_STATS[selT];
    label=`${s.name} (${s.cost}💰) — 拖拽到草地放置  | 右键:退场  ESC:取消`;
    color=s.color;
  } else if(selG){
    const s=GROUND_UNIT_STATS[selG];
    label=`${s.name} (${s.cost}💰) — 拖拽到路径放置  | 右键:退场  ESC:取消`;
    color=s.color;
  }
  ctx.save(); ctx.globalAlpha=0.65;
  ctx.fillStyle=color; ctx.font="11px monospace"; ctx.textAlign="right";
  ctx.fillText(label,state.cols*TILE_SIZE-16,20);
  ctx.restore();
}

function drawHpBar(ctx:CanvasRenderingContext2D,cx:number,cy:number,w:number,h:number,hp:number,max:number):void{
  const r=hp/max; ctx.fillStyle="#333"; ctx.fillRect(cx-w/2,cy,w,h);
  ctx.fillStyle=r>0.5?"#00ff88":r>0.25?"#ffaa00":"#ff3355"; ctx.fillRect(cx-w/2,cy,w*r,h);
}
