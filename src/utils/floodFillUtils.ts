import type { MappedPixel } from './pixelation';

type Cell = { row: number; col: number };

// 一轮扫描只创建一份访问表；入栈即标记，任意格子至多入栈一次。
function collectRegion(
  grid: MappedPixel[][],
  startRow: number,
  startCol: number,
  color: string,
  visited: Uint8Array[]
): Cell[] {
  const stack: Cell[] = [];
  const region: Cell[] = [];
  const visit = (row: number, col: number) => {
    const pixel = grid[row]?.[col];
    if (!pixel || visited[row][col] || pixel.isExternal || pixel.color !== color) return;
    visited[row][col] = 1;
    stack.push({ row, col });
  };

  visit(startRow, startCol);
  while (stack.length) {
    const cell = stack.pop()!;
    region.push(cell);
    const { row, col } = cell;
    visit(row - 1, col);
    visit(row + 1, col);
    visit(row, col - 1);
    visit(row, col + 1);
  }
  return region;
}

export function getConnectedRegion(
  grid: MappedPixel[][],
  startRow: number,
  startCol: number,
  color: string
): Cell[] {
  if (!grid?.[startRow]?.[startCol]) return [];
  return collectRegion(grid, startRow, startCol, color, grid.map(row => new Uint8Array(row.length)));
}

export function getAllConnectedRegions(grid: MappedPixel[][], color: string): Cell[][] {
  if (!grid?.length) return [];
  const visited = grid.map(row => new Uint8Array(row.length));
  const regions: Cell[][] = [];
  grid.forEach((line, row) => {
    line.forEach((pixel, col) => {
      if (!visited[row][col] && pixel && !pixel.isExternal && pixel.color === color) {
        regions.push(collectRegion(grid, row, col, color, visited));
      }
    });
  });
  return regions;
}

// 检查区域是否完全已完成
export function isRegionCompleted(
  region: { row: number; col: number }[],
  completedCells: Set<string>
): boolean {
  return region.every(({ row, col }) => completedCells.has(`${row},${col}`));
}

// 检查区域是否部分已完成
export function isRegionPartiallyCompleted(
  region: { row: number; col: number }[],
  completedCells: Set<string>
): boolean {
  return region.some(({ row, col }) => completedCells.has(`${row},${col}`));
}

// 获取区域的中心点（用于定位和显示）
export function getRegionCenter(region: { row: number; col: number }[]): { row: number; col: number } {
  if (region.length === 0) {
    return { row: 0, col: 0 };
  }

  const totalRow = region.reduce((sum, cell) => sum + cell.row, 0);
  const totalCol = region.reduce((sum, cell) => sum + cell.col, 0);

  // 凹形或空心区域的几何中心可能落在另一种颜色上。返回离中心最近的真实拼豆。
  const row = totalRow / region.length;
  const col = totalCol / region.length;
  const distance = (cell: Cell) => (cell.row - row) ** 2 + (cell.col - col) ** 2;
  return region.reduce((best, cell) => distance(cell) < distance(best) ? cell : best);
}

// 根据距离排序区域（用于最近优先的引导模式）
export function sortRegionsByDistance(
  regions: { row: number; col: number }[][],
  referencePoint: { row: number; col: number }
): { row: number; col: number }[][] {
  return regions.map(region => {
    const center = getRegionCenter(region);
    const distance = Math.abs(center.row - referencePoint.row) + Math.abs(center.col - referencePoint.col);
    return { region, distance };
  }).sort((a, b) => a.distance - b.distance).map(entry => entry.region);
}

// 根据大小排序区域（用于最大优先的引导模式）
export function sortRegionsBySize(
  regions: { row: number; col: number }[][]
): { row: number; col: number }[][] {
  return regions.sort((a, b) => b.length - a.length);
} 