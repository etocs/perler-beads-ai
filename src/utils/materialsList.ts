// The grid, rather than cached per-color statistics, is the source of truth after edits.
interface Cell { key: string; color: string; isExternal?: boolean }

export function countMaterialColors(grid: ReadonlyArray<ReadonlyArray<Cell>>) {
  const counts = new Map<string, number>();
  for (const row of grid) for (const cell of row) {
    if (!cell || cell.isExternal || cell.key === 'ERASE' || cell.key === 'TRANSPARENT') continue;
    const hex = cell.color.toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(hex)) continue;
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  return counts;
}

export function buildMaterials(counts: ReadonlyMap<string, number>, reserve: number, label: (hex: string) => string) {
  if (!Number.isInteger(reserve) || reserve < 0 || reserve > 100) throw new RangeError('invalid reserve');
  return Array.from(counts, ([hex, needed]) => {
    const name = label(hex);
    const extra = Math.ceil(needed * reserve / 100);
    return { hex, name: !name || name === '?' ? '未映射' : name, needed, extra, prepare: needed + extra };
  }).sort((a, b) => b.needed - a.needed || a.hex.localeCompare(b.hex));
}

export function materialCsv(rows: ReturnType<typeof buildMaterials>, system: string) {
  const quote = (v: string | number) => {
    const s = String(v);
    const text = /^[=+@\-\t\r]/.test(s) ? "'" + s : s;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const table = [['色号体系','色号','HEX','图纸用量（颗）','备用（颗）','建议备料（颗）'],
    ...rows.map(r => [system, r.name, r.hex, r.needed, r.extra, r.prepare])];
  return '\uFEFF' + table.map(cols => cols.map(quote).join(',')).join('\r\n') + '\r\n';
}
