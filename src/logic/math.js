// Pure math helpers for the Hopscotch Array station.
// Every number shown on screen is computed here and checked with assertions.

export const TOTAL_TILES = 24;

export function assert(cond, msg) {
  if (!cond) {
    const err = new Error('Math check failed: ' + msg);
    // eslint-disable-next-line no-console
    console.error(err.message);
    throw err;
  }
}

export function multiply(rows, cols) {
  assert(Number.isInteger(rows) && rows > 0, 'rows must be a positive whole number');
  assert(Number.isInteger(cols) && cols > 0, 'cols must be a positive whole number');
  let count = 0; // count tile by tile, like a child would
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) count++;
  assert(count === rows * cols, `${rows} x ${cols} counted ${count}`);
  return count;
}

/** All arrays that make 24 with at most `max` rows and columns. */
export function factorPairs(total = TOTAL_TILES, max = total) {
  const out = [];
  for (let r = 1; r <= Math.min(total, max); r++) {
    if (total % r === 0 && total / r <= max) out.push([r, total / r]);
  }
  out.forEach(([r, c]) => assert(multiply(r, c) === total, `pair ${r}x${c}`));
  return out;
}

export const DESIGNS = [
  { id: 'd1', rows: 4, cols: 6 },
  { id: 'd2', rows: 3, cols: 8 },
];

/** Commutative move: rows x cols = cols x rows. */
export function commutative({ rows, cols }) {
  const a = multiply(rows, cols);
  const b = multiply(cols, rows);
  assert(a === b, `commutative ${rows}x${cols}`);
  assert(a === TOTAL_TILES, `commutative total ${a}`);
  return { rows, cols, product: a, text: `${rows} × ${cols} = ${cols} × ${rows} = ${a}` };
}

/** Distributive move: split the columns into two parts. */
export function distributive({ rows, cols }, leftCols) {
  assert(leftCols > 0 && leftCols < cols, 'split must be inside the array');
  const rightCols = cols - leftCols;
  const left = multiply(rows, leftCols);
  const right = multiply(rows, rightCols);
  const total = left + right;
  assert(total === multiply(rows, cols), `distributive ${rows}x(${leftCols}+${rightCols})`);
  assert(total === TOTAL_TILES, `distributive total ${total}`);
  return {
    rows, cols, leftCols, rightCols, left, right, total,
    text: `(${rows} × ${leftCols}) + (${rows} × ${rightCols}) = ${left} + ${right} = ${total}`,
  };
}

/** Runs every check the app shows. Called at start-up and from the tests. */
export function verifyAllArithmetic() {
  const lines = [];
  for (const d of DESIGNS) {
    const p = multiply(d.rows, d.cols);
    assert(p === TOTAL_TILES, `design ${d.rows}x${d.cols}`);
    lines.push(`${d.rows} × ${d.cols} = ${p}`);
    lines.push(commutative(d).text);
  }
  assert(4 * 6 === 24 && 6 * 4 === 24, '4x6 and 6x4');
  assert(3 * 8 === 24 && 8 * 3 === 24, '3x8 and 8x3');
  const dist = distributive(DESIGNS[0], 4);
  assert(dist.left === 16 && dist.right === 8 && dist.total === 24, '(4x4)+(4x2)');
  assert(4 * 4 + 4 * 2 === 24, 'plain JS distributive');
  lines.push(dist.text);
  const pairs = factorPairs(24, 8);
  assert(JSON.stringify(pairs) === JSON.stringify([[3, 8], [4, 6], [6, 4], [8, 3]]), 'pairs up to 8');
  return lines;
}

/** Hop order on a rows x cols grid. Snake order keeps every hop short. */
export function snakeOrder(rows, cols) {
  const order = [];
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const c = r % 2 === 0 ? cols - 1 - k : k; // row 1 starts on the right
      order.push({ r, c });
    }
  }
  assert(order.length === multiply(rows, cols), 'snake length');
  return order;
}
