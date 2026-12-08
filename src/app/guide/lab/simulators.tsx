"use client";

import { useState } from "react";

const control = "min-h-11 rounded-lg border border-gray-700 px-3 py-2 focus-visible:outline-2 focus-visible:outline-aha";

export function Routes() {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [blocks, setBlocks] = useState<number[]>([]);
  const counts: number[] = [];
  for (let i = 0; i < rows * cols; i++) {
    const above = counts[i - cols] ?? 0;
    const left = i % cols === 0 ? 0 : counts[i - 1];
    counts.push(blocks.includes(i) ? 0 : i === 0 ? 1 : above + left);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <label>? <select value={rows} className={control} onChange={(event) => { setRows(Number(event.target.value)); setBlocks([]); }}>
          {[2, 3, 4, 5].map((size) => <option key={size}>{size}</option>)}
        </select></label>
        <label>? <select value={cols} className={control} onChange={(event) => { setCols(Number(event.target.value)); setBlocks([]); }}>
          {[2, 3, 4, 5].map((size) => <option key={size}>{size}</option>)}
        </select></label>
      </div>
      <div className="grid max-w-xs gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {counts.map((count, i) => {
          if (i === 0 || i === counts.length - 1) {
            return <span key={i} className="grid min-h-11 place-items-center rounded-lg border border-aha text-aha">{i === 0 ? "?" : "?"}</span>;
          }
          const blocked = blocks.includes(i);
          return <button key={i} type="button" className={control} aria-pressed={blocked}
            aria-label={`${Math.floor(i / cols) + 1}?${i % cols + 1}??${count}????????????`}
            onClick={() => setBlocks((current) => blocked ? current.filter((cell) => cell !== i) : [...current, i])}>
            {blocked ? "?" : count}
          </button>;
        })}
      </div>
      <p role="status">??????????? {counts.at(-1)} ??</p>
    </div>
  );
}

export function Triangle() {
  const [x, setX] = useState(5);
  const [height, setHeight] = useState(3);
  const apex = 20 + x * 14;
  const top = 110 - height * 14;
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 200 125" className="w-full max-w-xs" role="img" aria-label={`??8???${height}????`}>
        <line x1="18" x2="182" y1="110" y2="110" stroke="currentColor" opacity=".45" />
        <polygon points={`48,110 160,110 ${apex},${top}`} fill="currentColor" fillOpacity=".12" stroke="currentColor" className="text-aha" />
        <line x1={apex} x2={apex} y1={top} y2="110" stroke="currentColor" strokeDasharray="4 3" />
      </svg>
      <label className="flex flex-col gap-2">?????? {x}
        <input type="range" min="0" max="12" value={x} onChange={(event) => setX(Number(event.target.value))} />
      </label>
      <label className="flex flex-col gap-2">?? {height}
        <input type="range" min="1" max="7" value={height} onChange={(event) => setHeight(Number(event.target.value))} />
      </label>
      <p role="status">??? 8 ? {height} ? 2 ? {4 * height}</p>
    </div>
  );
}

function tossCoinPairs(batch: number) {
  const results = [0, 0, 0];
  for (let i = 0; i < batch; i++) {
    const heads = Number(Math.random() < 0.5) + Number(Math.random() < 0.5);
    results[heads]++;
  }
  return results;
}

export function Probability() {
  const [counts, setCounts] = useState([0, 0, 0]);
  const total = counts.reduce((sum, count) => sum + count, 0);
  function toss(batch: number) {
    const results = tossCoinPairs(batch);
    setCounts((current) => current.map((count, index) => count + results[index]));
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[10, 100].map((batch) => <button className={control} key={batch} type="button" onClick={() => toss(batch)}>{batch}????</button>)}
        <button className={control} type="button" onClick={() => setCounts([0, 0, 0])}>????</button>
      </div>
      <ul className="space-y-2">
        {counts.map((count, heads) => (
          <li key={heads} className="flex flex-wrap items-center gap-2">
            <span className="w-14">?{heads}?</span>
            <progress className="w-24 accent-aha" aria-label={`?${heads}????`} max={total || 1} value={count} />
            <span>{count}?</span>
          </li>
        ))}
      </ul>
      <p role="status">{total ? `${total}?????1?? ${(100 * counts[1] / total).toFixed(1)}%????50%?` : "?????????????????"}</p>
    </div>
  );
}
