"use client";
import { useEffect, useRef, useState } from "react";
import type { Candle } from "@/lib/demo-data";
import type { IChartApi } from "lightweight-charts";

export default function ChartPanel({ candles, symbol }: { candles: Candle[]; symbol: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let chart: IChartApi | null = null;
    let cancelled = false;
    (async () => {
      try {
        const mod = await import("lightweight-charts");
        if (cancelled || !ref.current) return;
        chart = mod.createChart(ref.current, { width: ref.current.clientWidth || 640, height: 320, layout: { background: { type: mod.ColorType.Solid, color: "#ffffff" }, textColor: "#27272a" }, grid: { vertLines: { color: "#f4f4f5" }, horzLines: { color: "#f4f4f5" } }, timeScale: { timeVisible: true } });
        const series = chart.addSeries(mod.CandlestickSeries, { upColor: "#15803d", downColor: "#b91c1c", wickUpColor: "#15803d", wickDownColor: "#b91c1c" });
        series.setData(candles.map((c) => ({ time: c.time as never, open: c.open, high: c.high, low: c.low, close: c.close })));
        const vol = chart.addSeries(mod.HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "" });
        vol.setData(candles.map((c) => ({ time: c.time as never, value: c.volume, color: c.close >= c.open ? "#bbf7d0" : "#fecaca" })));
        chart.timeScale().fitContent();
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; chart?.remove(); };
  }, [candles]);

  if (failed) {
    // Fallback: hand-drawn SVG candles from the same data (labeled as fallback).
    const w = 640, h = 280, pad = 8;
    const all = candles.flatMap((c) => [c.high, c.low]);
    const min = Math.min(...all), max = Math.max(...all);
    const x = (i: number) => pad + (i / Math.max(1, candles.length - 1)) * (w - pad * 2);
    const y = (v: number) => pad + (1 - (v - min) / Math.max(1e-9, max - min)) * (h - pad * 2);
    return (
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{symbol} / WETH — chart (SVG fallback; Lightweight Charts unavailable)</h3>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%" }} role="img" aria-label={`${symbol} price chart`}>
          {candles.map((c, i) => (
            <g key={i}>
              <line x1={x(i)} y1={y(c.high)} x2={x(i)} y2={y(c.low)} stroke={c.close >= c.open ? "#15803d" : "#b91c1c"} strokeWidth={1} />
              <rect x={x(i) - 3} y={y(Math.max(c.open, c.close))} width={6} height={Math.max(1, Math.abs(y(c.open) - y(c.close)))} fill={c.close >= c.open ? "#15803d" : "#b91c1c"} />
            </g>
          ))}
        </svg>
        <p className="small muted">Sample candles, hourly, DEMO data. Advanced Charts with your own datafeed is a separate TradingView integration (see docs/chart-coverage.json).</p>
      </div>
    );
  }
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>{symbol} / WETH — TradingView Lightweight Charts preview</h3>
      <div ref={ref} style={{ width: "100%" }} />
      <p className="small muted">Sample hourly candles, DEMO data. This preview uses the Lightweight Charts library; the full Advanced Charts integration needs your authorized TradingView distribution and a typed token datafeed (see docs/chart-coverage.json).</p>
    </div>
  );
}
