"use client";

import { useEffect, useMemo, useState } from "react";
import { db } from "../firebase-config";
import { ref, onValue } from "firebase/database";

type SensorSnapshot = {
  temp: number;
  vlaga: number;
  plin: number;
  status: string;
  timestamp: number;
};

type MetricConfig = {
  key: "temp" | "vlaga" | "plin";
  label: string;
  unit: string;
  color: string;
};

const MAX_HISTORY_POINTS = 24;

const METRICS: MetricConfig[] = [
  { key: "temp", label: "Temperatura", unit: "°C", color: "#ffb347" },
  { key: "vlaga", label: "Vlažnost", unit: "%", color: "#64d8ff" },
  { key: "plin", label: "Plin (MQ-2)", unit: "", color: "#ff6bd6" },
];

const initialSnapshot: SensorSnapshot = {
  temp: 0,
  vlaga: 0,
  plin: 0,
  status: "Učitavanje...",
  timestamp: Date.now(),
};

function App() {
  const [latest, setLatest] = useState<SensorSnapshot>(initialSnapshot);
  const [history, setHistory] = useState<SensorSnapshot[]>([initialSnapshot]);

  useEffect(() => {
    const kakanjRef = ref(db, "Kakanj");
    const unsubscribe = onValue(kakanjRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        return;
      }

      const sanitized: SensorSnapshot = {
        temp: Number(data.temperatura ?? 0),
        vlaga: Number(data.vlaznost ?? 0),
        plin: Number(data.plin_raw ?? 0),
        status: data.status ?? "Bez statusa",
        timestamp: Date.now(),
      };

      setLatest(sanitized);
      setHistory((prev) => {
        const next = [...prev, sanitized];
        return next.slice(-MAX_HISTORY_POINTS);
      });
    });

    return () => unsubscribe();
  }, []);

  const metrics = useMemo(() => {
    return METRICS.map((metric) => {
      const values = history.map((item) => item[metric.key]);
      const latestValue = latest[metric.key];
      const previousValue =
        values.length > 1 ? values[values.length - 2] : latestValue;
      const delta = latestValue - previousValue;

      return {
        ...metric,
        value: latestValue,
        values,
        delta,
        trend: delta >= 0 ? "up" : "down",
      };
    });
  }, [history, latest]);

  const recentEvents = [...history].slice(-6).reverse();

  return (
    <main className="app-shell">
      <div className="orb orb--one" />
      <div className="orb orb--two" />

      <section className="hero">
        <div>
          <p className="eyebrow">Realtime podaci . Kakanj</p>
          <h1>Kakanj Eko Monitor</h1>
          <p className="intro">
            Praćenje temperature, vlažnosti i koncentracije plina iz lokalne IoT
            stanice – pregledno i spremno za brzu reakciju.
          </p>
        </div>

        <div
          className="status-pill"
          data-tone={resolveStatusTone(latest.status)}
        >
          <span className="status-dot" />
          {latest.status}
        </div>
      </section>

      <section className="grid grid--metrics">
        {metrics.map((metric) => (
          <article key={metric.key} className="metric-card">
            <header>
              <div>
                <p className="label">{metric.label}</p>
                <h3>
                  {formatValue(metric.value, metric.key)} {metric.unit}
                </h3>
              </div>
              <span className={`trend trend--${metric.trend}`}>
                {metric.delta >= 0 ? "▲" : "▼"}{" "}
                {Math.abs(metric.delta).toFixed(1)}
                {metric.unit}
              </span>
            </header>

            <Sparkline values={metric.values} color={metric.color} />
          </article>
        ))}
      </section>

      <section className="grid grid--details">
        <article className="panel">
          <header className="panel__header">
            <div>
              <p className="eyebrow">Dnevnik promjena</p>
              <h4>Posljednjih {recentEvents.length} očitanja</h4>
            </div>
            <span className="tiny-pill">
              osvježeno {formatRelativeTime(latest.timestamp)}
            </span>
          </header>

          <ul className="history-list">
            {recentEvents.map((event) => (
              <li key={event.timestamp}>
                <div>
                  <p className="label">{formatTimestamp(event.timestamp)}</p>
                  <strong>{event.status}</strong>
                </div>

                <div className="history-values">
                  <span>{event.temp.toFixed(1)} °C</span>
                  <span>{event.vlaga.toFixed(1)} %</span>
                  <span>{Math.round(event.plin)}</span>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel panel--highlight">
          <h4>Brzi uvid</h4>
          <div className="meta-grid">
            <div>
              <p className="label">Ukupno uzoraka</p>
              <strong>{history.length}</strong>
            </div>
            <div>
              <p className="label">Zadnja sinkronizacija</p>
              <strong>{formatTimestamp(latest.timestamp)}</strong>
            </div>
            <div>
              <p className="label">Trend temperature</p>
              <strong>{describeTrend(history, "temp")}</strong>
            </div>
            <div>
              <p className="label">Trend vlažnosti</p>
              <strong>{describeTrend(history, "vlaga")}</strong>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const width = 220;
  const height = 80;
  const padding = 8;

  const points = useMemo(() => {
    if (values.length === 0) {
      return "";
    }

    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const step =
      values.length === 1 ? 0 : (width - padding * 2) / (values.length - 1);

    return values
      .map((value, index) => {
        const x = padding + index * step;
        const normalized = (value - min) / range;
        const y = height - padding - normalized * (height - padding * 2);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");
  }, [height, padding, values, width]);

  const lastValue = values[values.length - 1] ?? 0;
  const max = Math.max(...values, lastValue);
  const min = Math.min(...values, lastValue);
  const range = max - min || 1;
  const normalized = (lastValue - min) / range;
  const lastX = width - padding;
  const lastY = height - padding - normalized * (height - padding * 2);

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`}>
      <polyline points={points} stroke={color} fill="none" />
      {values.length > 0 && <circle cx={lastX} cy={lastY} r={4} fill={color} />}
    </svg>
  );
}

function resolveStatusTone(status: string) {
  const normalized = status.toUpperCase();
  if (normalized.includes("OPASNOST")) {
    return "danger";
  }
  if (normalized.includes("UPOZORENJE") || normalized.includes("DIM")) {
    return "warn";
  }
  return "safe";
}

function formatValue(value: number, key: "temp" | "vlaga" | "plin") {
  if (key === "plin") {
    return Math.round(value).toString();
  }
  return value.toFixed(1);
}

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("hr-HR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelativeTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  const seconds = Math.max(1, Math.floor(diff / 1000));
  if (seconds < 60) {
    return `prije ${seconds} s`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `prije ${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  return `prije ${hours} h`;
}

function describeTrend(history: SensorSnapshot[], key: "temp" | "vlaga") {
  if (history.length < 2) {
    return "Nedovoljno podataka";
  }
  const recent = history.slice(-5).map((item) => item[key]);
  const delta = recent[recent.length - 1] - recent[0];
  if (Math.abs(delta) < 0.4) {
    return "Stabilno";
  }
  return delta > 0 ? "U porastu" : "U padu";
}

export default App;
