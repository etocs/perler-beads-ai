import { useMemo, useState } from 'react';
import type { MappedPixel } from '../utils/pixelation';
import { getColorKeyByHex, type ColorSystem } from '../utils/colorSystemUtils';
import { buildMaterials, countMaterialColors, materialCsv } from '../utils/materialsList';

export default function MaterialsList({ grid, system }: { grid: MappedPixel[][]; system: ColorSystem }) {
  const [reserve, setReserve] = useState(0);
  const counts = useMemo(() => countMaterialColors(grid), [grid]);
  const rows = useMemo(() => buildMaterials(counts, reserve, h => getColorKeyByHex(h, system)), [counts, reserve, system]);
  const needed = rows.reduce((n, r) => n + r.needed, 0);
  const prepare = rows.reduce((n, r) => n + r.prepare, 0);
  function download() {
    const url = URL.createObjectURL(new Blob([materialCsv(rows, system)], {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = '拼豆备料清单-' + system + '.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <details className="w-full md:max-w-2xl mt-4 p-4 border rounded-lg">
    <summary className="cursor-pointer font-semibold">备料清单 · {rows.length} 色 / {needed} 颗</summary>
    <p className="my-2 text-sm">按当前图纸的非透明格统计，备用量逐色向上取整。色号缺失时请按 HEX 核对。</p>
    <label>备用比例 <select value={reserve} onChange={e => setReserve(Number(e.target.value))}>
      {[0, 5, 10, 15].map(n => <option key={n} value={n}>{n}%</option>)}
    </select></label>
    <span className="ml-4" aria-live="polite">建议备料 {prepare} 颗</span>
    <div className="mt-3 max-h-64 overflow-auto">
      <table className="w-full text-sm text-left">
        <caption className="sr-only">{system} 备料清单</caption>
        <thead><tr>{['色号 (' + system + ')','HEX','用量','备用','备料'].map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.hex}><td>{r.name}</td><td>{r.hex}</td><td>{r.needed}</td><td>{r.extra}</td><td>{r.prepare}</td></tr>)}</tbody>
      </table>
    </div>
    <button type="button" disabled={!rows.length} onClick={download} className="mt-3 px-3 py-2 border rounded disabled:opacity-50">下载备料清单 CSV</button>
  </details>;
}
