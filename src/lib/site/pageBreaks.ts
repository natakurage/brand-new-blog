// 行や画像などが、本文の始まりから測ってどこからどこまでを占めるか
export type Box = { start: number; end: number };

// 小数の座標の誤差で、収まっている箱を切れたとみなさないための余裕
const TOLERANCE = 1;

// ページの端で切れる箱は、次のページの最初に回す
export const pageStarts = (boxes: Box[], pageSize: number): number[] => {
  const total = boxes.reduce((max, box) => Math.max(max, box.end), 0);
  const starts = [0];
  for (let start = 0; start + pageSize + TOLERANCE < total;) {
    const limit = start + pageSize;
    const cut = boxes.reduce((min, box) => (box.end > limit + TOLERANCE ? Math.min(min, box.start) : min), Infinity);
    // 1ページに収まらない箱（大きな画像など）は、ページの大きさで切るしかない
    start = cut > start ? cut : limit;
    starts.push(start);
  }
  return starts;
};

export const pageIndexAt = (starts: number[], position: number): number =>
  Math.max(0, starts.findLastIndex((start) => start <= position + TOLERANCE));
