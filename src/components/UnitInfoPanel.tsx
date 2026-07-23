import type { TowerType, GroundUnitType } from "../game/types";
import { TOWER_STATS, GROUND_UNIT_STATS, HEAL_AMOUNT, TILE_SIZE } from "../game/config";

interface Props {
  selectedTower: TowerType | null;
  selectedGround: GroundUnitType | null;
  onCancel: () => void;
}

export default function UnitInfoPanel({ selectedTower, selectedGround, onCancel }: Props) {
  if (!selectedTower && !selectedGround) return null;

  const towerStats = selectedTower ? TOWER_STATS[selectedTower] : null;
  const groundStats = selectedGround ? GROUND_UNIT_STATS[selectedGround] : null;
  const stats = towerStats || groundStats!;
  const typeLabel = selectedTower ? "防御塔" : "地面单位";

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div style={{ ...styles.icon, background: stats.color }} />
        <div>
          <div style={styles.name}>{stats.name}</div>
          <div style={styles.typeLabel}>{typeLabel}</div>
        </div>
      </div>
      <div style={styles.divider} />
      <div style={styles.statsGrid}>
        {selectedTower && towerStats && (
          <>
            {selectedTower === "healer" ? (
              <StatRow label="治疗量" value={`${HEAL_AMOUNT}/跳`} highlight />
            ) : (
              <StatRow label="伤害" value={towerStats.damage.toString()} />
            )}
            <StatRow label="范围" value={`${towerStats.range}px (${Math.floor(towerStats.range / TILE_SIZE)}格)`} />
            <StatRow label="频率" value={`${towerStats.fireRate}/秒`} />
            <StatRow label="生命" value={towerStats.hp.toString()} />
            {towerStats.splash > 0 && <StatRow label="溅射" value={`${towerStats.splash}px`} highlight />}
            {towerStats.slow > 0 && <StatRow label="减速" value={`${towerStats.slow}秒`} highlight />}
          </>
        )}
        {selectedGround && groundStats && (
          <>
            <StatRow label="攻击" value={groundStats.attack.toString()} />
            <StatRow label="防御" value={groundStats.defense.toString()} />
            <StatRow label="生命" value={groundStats.hp.toString()} />
            <StatRow label="攻速" value={`${groundStats.attackSpeed}/秒`} />
            <StatRow label="阻挡数" value={groundStats.blockCount.toString()} highlight={groundStats.blockCount > 1} />
            <StatRow label="阻挡范围" value={`${TILE_SIZE * 0.6 | 0}px`} />
          </>
        )}
        <StatRow label="费用" value={`${stats.cost} 💰`} cost />
      </div>
      <div style={styles.divider} />
      <div style={styles.hint}>{selectedTower ? "点击草地放置" : "点击路径放置"}</div>
      <button style={styles.cancelBtn} onClick={onCancel}>✕ 取消部署</button>
    </div>
  );
}

function StatRow({ label, value, highlight, cost }: { label: string; value: string; highlight?: boolean; cost?: boolean }) {
  return (
    <div style={styles.statRow}>
      <span style={styles.statLabel}>{label}</span>
      <span style={{ ...styles.statValue, color: cost ? "#ffaa00" : highlight ? "#00ff88" : "#fff" }}>{value}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: { position:"fixed",right:12,top:"50%",transform:"translateY(-50%)",width:200,background:"rgba(10,15,10,0.95)",border:"1px solid #1a3a1a",borderRadius:8,padding:16,fontFamily:"'Courier New', monospace",color:"#ccc",zIndex:100,boxShadow:"0 0 20px rgba(0,255,136,0.1)" },
  header: { display:"flex",alignItems:"center",gap:10,marginBottom:8 },
  icon: { width:32,height:32,borderRadius:4,flexShrink:0 },
  name: { fontSize:16,fontWeight:"bold",color:"#fff" },
  typeLabel: { fontSize:10,color:"#666",textTransform:"uppercase" },
  divider: { height:1,background:"#1a2a1a",margin:"8px 0" },
  statsGrid: { display:"flex",flexDirection:"column",gap:4 },
  statRow: { display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:12 },
  statLabel: { color:"#888" },
  statValue: { fontWeight:"bold" },
  hint: { fontSize:11,color:"#555",textAlign:"center",marginBottom:8 },
  cancelBtn: { width:"100%",padding:"6px 0",background:"rgba(255,51,85,0.15)",border:"1px solid rgba(255,51,85,0.3)",color:"#ff6688",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:12 },
};
