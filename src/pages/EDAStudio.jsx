import React, { useState, useEffect, useMemo } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { supabase } from "../supabaseClient";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

/**
 * EDAStudio (upgraded)
 * - Keeps sidebar dataset selection
 * - Handles all fields returned by backend eda.js
 * - Adds a responsive correlation heatmap (pure-React grid)
 * - Fixes chart overflow and layout issues
 */

export default function EDAStudio() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [edaData, setEdaData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [visibleCharts, setVisibleCharts] = useState(6);

  async function getAccessToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  // Fetch list of datasets (same as before)
  const fetchDatasets = async () => {
    try {
      setLoading(true);
      const token = await getAccessToken();
      const response = await fetch("http://localhost:5000/api/datasets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch datasets");

      const data = await response.json();
      setDatasets(data || []);

      if (data && data.length > 0) {
        // keep the dataset object as-is (could be id number or string); use strict equality by string when comparing elsewhere
        const first = data[0];
        setSelectedDataset(first);
        await handleDatasetSelect(first);
      } else {
        setSelectedDataset(null);
        setEdaData(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Accept either full dataset object or an object from list; robust to id types
  const handleDatasetSelect = async (dataset) => {
    if (!dataset) return;
    setSelectedDataset(dataset);
    setEdaData(null);
    setError(null);
    setLoading(true);

    try {
      const token = await getAccessToken();
      // ensure id is string when building URL
      const id = dataset.id ?? dataset.value ?? dataset;
      const response = await fetch(`http://localhost:5000/api/eda/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || "Failed to perform EDA");
      }
      const data = await response.json();
      setEdaData(data);
    } catch (err) {
      setError(err.message || "Failed to load EDA");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // convenience derived values
  const name = selectedDataset?.filename || "Select a dataset";
  const summary = edaData?.summary || {};
  const previewData = edaData?.previewData || [];
  const histograms = edaData?.histograms || {};
  // missingData may be object { perColumn: [...] } in new backend, but older code expects array
  const missingData =
    Array.isArray(edaData?.missingData) ? edaData.missingData : edaData?.missingData?.perColumn || [];
  const suggestions = edaData?.suggestions || [];
  const schema = edaData?.schema || [];
  const correlations = edaData?.correlations || null; // expect { pearson: {...}, pairs: [...] }
  const vif = edaData?.vif || null;
  const targetAnalysis = edaData?.targetAnalysis || null;
  const { rows = "N/A", columns = "N/A", missingPercent = "N/A" } = summary;

  const tableHeaders = previewData.length > 0 ? Object.keys(previewData[0]) : [];

  // Derived counts numeric vs categorical
  const numericCount = useMemo(() => schema.filter((s) => s.type === "numeric").length, [schema]);
  const categoricalCount = useMemo(() => schema.filter((s) => s.type === "categorical").length, [schema]);

  // --- Correlation heatmap helpers ---
  // expects correlations.pearson to be an object-of-objects keyed by column name
  const corrMatrix = correlations?.pearson || null;
  const corrCols = corrMatrix ? Object.keys(corrMatrix) : [];

  // color scale diverging: negative -> blue, zero -> dark, positive -> orange
  const colorForCorr = (v) => {
    // v range [-1, 1]
    if (v === null || v === undefined || Number.isNaN(v)) return "#111827";
    const val = Math.max(-1, Math.min(1, Number(v)));
    // map negative [-1..0] to blue scale, positive [0..1] to orange scale
    if (val < 0) {
      // interpolate between deep blue and dark gray
      const t = Math.abs(val); // 0..1
      // blue: #0369a1 (t=1), dark: #0f172a (t=0)
      const c1 = [15,23,42]; // #0f172a
      const c2 = [3,105,161]; // #0369a1
      const r = Math.round(c1[0] + (c2[0]-c1[0])*t);
      const g = Math.round(c1[1] + (c2[1]-c1[1])*t);
      const b = Math.round(c1[2] + (c2[2]-c1[2])*t);
      return `rgb(${r},${g},${b})`;
    } else {
      const t = val; // 0..1
      // dark -> orange: dark #0f172a to orange #f97316
      const c1 = [15,23,42]; // #0f172a
      const c2 = [249,115,22]; // #f97316
      const r = Math.round(c1[0] + (c2[0]-c1[0])*t);
      const g = Math.round(c1[1] + (c2[1]-c1[1])*t);
      const b = Math.round(c1[2] + (c2[2]-c1[2])*t);
      return `rgb(${r},${g},${b})`;
    }
  };

  // clamp chart label lengths to avoid overflow
  const clampLabel = (s, n = 18) => (String(s).length > n ? `${String(s).slice(0, n-1)}…` : s);

  // Render
  return (
    <div className="flex min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-white">
      {/* Sidebar (kept as you insisted) */}
      <aside className="w-1/4 bg-gray-950 p-6 shadow-xl rounded-r-2xl border-r border-orange-600 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4 text-orange-500">Datasets</h2>

        {loading && datasets.length === 0 && <p className="text-gray-400">Loading datasets...</p>}

        <ul className="space-y-2">
          {datasets.length === 0 && !loading && (
            <li className="text-gray-400">No datasets found.</li>
          )}

          {datasets.map((ds) => {
            const isActive = String(selectedDataset?.id) === String(ds.id);
            return (
              <li
                key={String(ds.id)}
                className={`cursor-pointer p-3 rounded-lg transition select-none ${
                  isActive ? "bg-orange-600 text-white" : "hover:bg-gray-800"
                }`}
                onClick={() => handleDatasetSelect(ds)}
                title={ds.filename}
              >
                <div className="text-sm font-medium">{ds.filename}</div>
                <div className="text-xs text-gray-300 mt-1">{ds.description || ""}</div>
              </li>
            );
          })}
        </ul>

        {/* quick stats */}
        <div className="mt-6 border-t border-gray-800 pt-4 text-gray-300 text-sm space-y-2">
          <div>Datasets: <span className="text-orange-400 font-medium">{datasets.length}</span></div>
          <div>Selected: <span className="text-orange-400 font-medium">{selectedDataset?.filename || '-'}</span></div>
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <h1 className="text-4xl font-bold text-orange-500">{name} Analysis</h1>

        {loading && <p className="text-gray-400 text-center">Fetching EDA results...</p>}
        {error && !loading && <p className="text-center text-red-500">{error}</p>}

        {edaData && !loading && (
          <>
            {/* Top summary + numeric/categorical counts */}
            <section className="grid grid-cols-1 md:grid-cols-6 gap-6">
              <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-6">
                <StatBox label="Rows" value={rows?.toLocaleString?.() ?? rows} />
                <StatBox label="Columns" value={columns} />
                <StatBox label="Missing %" value={missingPercent} />
                <StatBox label="Total Missing" value={edaData.summary?.missingCells ?? "0"} />
              </div>

              <div className="md:col-span-2 p-4 bg-gray-900 rounded-xl border border-orange-600">
                <h3 className="text-lg font-semibold text-orange-300 mb-3">Schema</h3>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-gray-300">Numeric</div>
                  <div className="text-xl font-semibold text-orange-400">{numericCount}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-300">Categorical</div>
                  <div className="text-xl font-semibold text-orange-400">{categoricalCount}</div>
                </div>
                {vif && (
                  <div className="mt-4 text-sm">
                    <div className="font-medium text-gray-300">VIF</div>
                    {vif.skipped ? (
                      <div className="text-xs text-gray-400 mt-1">{vif.reason}</div>
                    ) : (
                      <div className="mt-1 max-h-36 overflow-auto">
                        {Object.entries(vif.vif || {}).slice(0, 20).map(([k, v]) => (
                          <div key={k} className="flex justify-between text-xs text-gray-300 py-0.5 border-b border-gray-800">
                            <div>{clampLabel(k, 18)}</div>
                            <div className={`font-medium ${v > 10 ? "text-red-400" : "text-orange-300"}`}>{v === null ? "-" : v}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* suggestions */}
            {suggestions && suggestions.length > 0 && (
              <section className="bg-gray-900 rounded-xl p-4 shadow-lg border border-orange-600">
                <h2 className="text-xl font-semibold text-orange-300 mb-3">Suggestions</h2>
                <div className="space-y-2">
                  {suggestions.map((s, i) => (
                    <div key={i} className="bg-gray-800 p-3 rounded-md">
                      <div className="text-sm text-orange-400 font-semibold">{s.type}</div>
                      <div className="text-sm text-gray-200">{s.message}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Preview */}
            <section className="bg-gray-900 rounded-xl p-4 shadow-lg border border-orange-600">
              <h2 className="text-2xl font-semibold mb-4 text-orange-400">Preview: First {previewData.length} Rows</h2>
              {previewData.length > 0 ? (
                <div className="overflow-auto">
                  <table className="min-w-full table-auto border-collapse">
                    <thead>
                      <tr>
                        {tableHeaders.map((h) => (
                          <th key={h} className="px-3 py-2 text-left text-xs text-orange-200 border-b border-gray-800">{clampLabel(h, 24)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.map((row, i) => (
                        <tr key={i} className={i % 2 === 0 ? "bg-gray-800" : "bg-gray-900"}>
                          {tableHeaders.map((h) => (
                            <td key={h} className="px-3 py-2 text-sm border-b border-gray-800">{String(row[h] ?? "")}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-400 italic">No preview data available.</p>
              )}
            </section>

            {/* Missing values */}
            {missingData && missingData.length > 0 && (
              <section className="bg-gray-900 rounded-xl p-4 shadow-lg border border-orange-600">
                <h2 className="text-2xl mb-3 text-orange-400">Missing Values per Column</h2>
                <div className="h-72">
                  <Bar
                    data={{
                      labels: missingData.map((m) => clampLabel(m.column, 18)),
                      datasets: [
                        {
                          label: "% Missing",
                          data: missingData.map((m) => parseFloat(String(m.missingPct).replace("%", "")) || 0),
                          backgroundColor: "#F97316",
                        },
                      ],
                    }}
                    options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
                  />
                </div>
              </section>
            )}

            {/* Correlation Heatmap */}
            {corrMatrix && corrCols.length > 0 ? (
              <section className="bg-gray-900 rounded-xl p-4 shadow-lg border border-orange-600">
                <h2 className="text-2xl mb-3 text-orange-400">Correlation (Pearson) Heatmap</h2>
                <div className="overflow-auto">
                  <CorrelationHeatmap matrix={corrMatrix} cols={corrCols} colorForCorr={colorForCorr} clampLabel={clampLabel} />
                </div>
              </section>
            ) : (
              <section className="bg-gray-900 rounded-xl p-4 shadow-lg border border-orange-600">
                <h2 className="text-2xl mb-3 text-orange-400">Correlation</h2>
                <p className="text-gray-400">No correlation data available for this dataset.</p>
              </section>
            )}

            {/* Feature Distributions */}
            <section>
              <h2 className="text-3xl mb-6 text-orange-400">Feature Distributions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Object.entries(histograms).slice(0, visibleCharts).map(([col, data], idx) => (
                  <div key={col + idx} className="p-6 bg-gray-900 rounded-xl shadow-lg border border-orange-600">
                    <h3 className="text-xl mb-3 text-orange-300">{col}</h3>
                    <div className="h-64">
                      {data.labels && data.labels.length <= 12 ? (
                        <Pie
                          data={{
                            labels: data.labels.map((l) => clampLabel(l, 18)),
                            datasets: [{ data: data.bins, backgroundColor: ["#F97316","#FB923C","#FACC15","#FDA4AF","#C084FC","#34D399","#60A5FA"] }],
                          }}
                          options={{ maintainAspectRatio: false }}
                        />
                      ) : (
                        <Bar
                          data={{
                            labels: (data.labels || []).map((l) => clampLabel(l, 18)),
                            datasets: [{ label: col, data: data.bins || [], backgroundColor: "#FB923C" }],
                          }}
                          options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
                        />
                      )}
                    </div>

                    {/* show small stats under chart if available */}
                    {edaData.stats && edaData.stats[col] && (
                      <div className="mt-3 text-sm text-gray-300 grid grid-cols-3 gap-2">
                        <div>Mean: <span className="text-orange-300 font-medium">{edaData.stats[col].mean}</span></div>
                        <div>Std: <span className="text-orange-300 font-medium">{edaData.stats[col].std}</span></div>
                        <div>Unique: <span className="text-orange-300 font-medium">{edaData.stats[col].unique}</span></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {Object.keys(histograms).length > visibleCharts && (
                <div className="text-center mt-6">
                  <button onClick={() => setVisibleCharts((p) => p + 6)} className="px-6 py-3 bg-orange-600 rounded-lg hover:bg-orange-700 transition">Load More Charts</button>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

/* ---------- small components ---------- */

function StatBox({ label, value }) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 text-center shadow-md border border-orange-600">
      <div className="text-2xl font-semibold text-orange-400">{value}</div>
      <div className="text-gray-300 mt-1 text-sm">{label}</div>
    </div>
  );
}

/**
 * CorrelationHeatmap
 * - matrix: object-of-objects matrix[colA][colB] = value (-1..1)
 * - cols: array of column names in order
 * - colorForCorr: function(v) -> color string
 */
function CorrelationHeatmap({ matrix, cols, colorForCorr, clampLabel }) {
  // compute a square grid where top row/left column show labels
  // we'll render as CSS grid, each cell square, with scroll if too wide
  const N = cols.length;
  // cell size responsive clamp
  const cellSize = Math.max(28, Math.min(48, Math.floor(600 / Math.max(6, N)))); // keeps cells reasonable
  const gridWidth = cellSize * (N + 1); // +1 for labels column

  return (
    <div className="rounded-md bg-black/40 p-2" style={{ overflow: "auto" }}>
      <div style={{ minWidth: gridWidth }} className="inline-block">
        {/* header row */}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${N + 1}, ${cellSize}px)` }}>
          <div style={{ width: cellSize, height: cellSize }}></div>
          {cols.map((c) => (
            <div key={"h-" + c} title={c} className="text-xs text-orange-200 truncate flex items-center justify-center px-1" style={{ width: cellSize, height: cellSize }}>
              {clampLabel(c, 12)}
            </div>
          ))}
        </div>

        {/* body rows */}
        {cols.map((r) => (
          <div key={"r-" + r} style={{ display: "grid", gridTemplateColumns: `repeat(${N + 1}, ${cellSize}px)` }}>
            {/* row label */}
            <div title={r} className="text-xs text-orange-200 truncate flex items-center justify-center px-1" style={{ width: cellSize, height: cellSize }}>
              {clampLabel(r, 12)}
            </div>

            {/* cells */}
            {cols.map((c) => {
              const v = matrix[r] && matrix[r][c] != null ? Number(matrix[r][c]) : null;
              const bg = colorForCorr(v);
              const display = v === null ? "—" : v.toFixed(2);
              const title = `${r} × ${c}: ${display}`;
              const isDiag = r === c;
              return (
                <div
                  key={r + "-" + c}
                  title={title}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    background: bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isDiag ? "#fff" : "#fff",
                    fontSize: 11,
                    border: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <span style={{ textShadow: "0 1px 0 rgba(0,0,0,0.6)" }}>{display}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
