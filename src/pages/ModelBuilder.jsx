import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { supabase } from '../supabaseClient';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend);

const algorithmsByTask = {
  Classification: [
    { name: 'Logistic Regression', params: [] },
    { name: 'Random Forest', params: [] },
    { name: 'Decision Tree', params: [] },
    { name: 'KNN', params: [] },
    { name: 'SVM', params: [] },
  ],
  Regression: [
    { name: 'Linear Regression', params: [] },
    { name: 'SVR', params: [] },
    { name: 'Decision Tree', params: [] },
  ],
  Clustering: [
    { name: 'K-Means', params: [{ name: 'n_clusters', label: 'Number of Clusters', type: 'number', default: 3 }] },
    { name: 'DBSCAN', params: [{ name: 'eps', label: 'Epsilon', type: 'number', default: 0.5 }] },
  ],
};

export default function ModelBuilder() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [columns, setColumns] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [targetVariable, setTargetVariable] = useState('');
  const [taskType, setTaskType] = useState('Regression');
  const [selectedAlgo, setSelectedAlgo] = useState(algorithmsByTask.Regression[0]);
  const [params, setParams] = useState({});
  const [training, setTraining] = useState(false);
  const [status, setStatus] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState('');
  const [tempModelId, setTempModelId] = useState(null);
  const [modelSaved, setModelSaved] = useState(false);
  const [savedModelPath, setSavedModelPath] = useState(null);

  const [customModelName, setCustomModelName] = useState(''); // ✅ New state for custom model name

  const [preprocess, setPreprocess] = useState({
    scaling: 'none',
    imputation: 'none',
    encodeCategorical: true,
  });

  async function getAccessToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  async function getUserId() {
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id || null;
  }

  const fetchDatasets = async () => {
    try {
      const token = await getAccessToken();
      const resp = await fetch('http://localhost:5000/api/models/datasets', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) throw new Error('Failed to fetch datasets');
      const d = await resp.json();
      setDatasets(d || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unknown error fetching datasets');
    }
  };

  const fetchColumnsAndPreview = async (datasetId) => {
    try {
      const token = await getAccessToken();
      const colResp = await fetch(`http://localhost:5000/api/models/columns/${datasetId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!colResp.ok) throw new Error('Failed to fetch columns');
      const colData = await colResp.json();
      const clean = (colData.columns || []).map((c) => String(c).trim().replace(/\r/g, ''));
      setColumns(clean);

      const prevResp = await fetch(`http://localhost:5000/api/models/preview/${datasetId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!prevResp.ok) {
        console.warn('Preview fetch failed');
        setPreviewRows([]);
        return;
      }
      const prevData = await prevResp.json();
      const normalized = (prevData.rows || []).map((row) => {
        const newRow = {};
        Object.keys(row).forEach((k) => {
          newRow[String(k).trim().replace(/\r/g, '')] = row[k];
        });
        return newRow;
      });
      setPreviewRows(normalized);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load columns/preview');
      setColumns([]);
      setPreviewRows([]);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);

  const handleDatasetChange = (e) => {
    const selectedId = e.target.value;
    const ds = datasets.find((d) => String(d.id) === selectedId);
    setSelectedDataset(ds || null);
    setColumns([]);
    setPreviewRows([]);
    setTargetVariable('');
    setMetrics(null);
    setModelSaved(false);
    setStatus('');
    setError('');
    if (ds) {
      fetchColumnsAndPreview(ds.id);
    }
  };

  const onAlgoChange = (e) => {
    const algoName = e.target.value;
    const task = Object.values(algorithmsByTask).flat().find((a) => a.name === algoName);
    setSelectedAlgo(task);
    if (task?.params) {
      const initialParams = task.params.reduce((acc, p) => ({ ...acc, [p.name]: p.default }), {});
      setParams(initialParams);
    } else {
      setParams({});
    }
    setMetrics(null);
    setStatus('');
    setModelSaved(false);
  };

  const handleParamChange = (e, paramName) => {
    const val = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setParams((prev) => ({ ...prev, [paramName]: val }));
  };

  const handleScalingChange = (val) => setPreprocess((p) => ({ ...p, scaling: val }));
  const handleImputeChange = (val) => setPreprocess((p) => ({ ...p, imputation: val }));
  const handleEncodeToggle = () => setPreprocess((p) => ({ ...p, encodeCategorical: !p.encodeCategorical }));

  const startTraining = async () => {
    setError('');
    setMetrics(null);
    setModelSaved(false);
    setSavedModelPath(null);

    if (!selectedDataset || !selectedAlgo) {
      setError('Please select a dataset and an algorithm.');
      return;
    }
    if (selectedAlgo.name !== 'K-Means' && selectedAlgo.name !== 'DBSCAN' && !targetVariable) {
      setError('Please select a target variable for supervised learning tasks.');
      return;
    }

    setTraining(true);
    setStatus('Training started...');

    try {
      const token = await getAccessToken();
      const body = {
        datasetId: selectedDataset.id,
        target_variable: (targetVariable || '').trim(),
        algorithm: selectedAlgo.name,
        params,
        preprocessing: preprocess,
        train_test_split: 0.25,
        random_state: 42,
      };

      const resp = await fetch('http://localhost:5000/api/models/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok) {
        if (ct.includes('application/json')) {
          const errJson = await resp.json();
          throw new Error(errJson.error || errJson.message || 'Training failed');
        } else {
          const text = await resp.text();
          console.error('Non-JSON error from train endpoint:', text);
          throw new Error('Training service returned an unexpected response. Check server logs.');
        }
      }

      if (!ct.includes('application/json')) {
        const text = await resp.text();
        console.error('Train endpoint returned non-json success payload:', text);
        throw new Error('Training service returned a non-JSON response.');
      }

      const data = await resp.json();
      setMetrics(data.metrics || null);
      setTempModelId(data.temp_model_id);
      setStatus(data.message || 'Training completed.');
      setError('');
    } catch (err) {
      console.error('Training error:', err);
      setStatus('Training failed.');
      setError(err.message || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  const handleSaveModel = async () => {
    if (!customModelName.trim()) {
      setError('Please enter a model name before saving.');
      return;
    }

    setStatus('Saving model...');
    setError('');
    try {
      const userId = await getUserId();
      if (!userId) {
        throw new Error("User not authenticated. Can't save model.");
      }

      const token = await getAccessToken();

      const resp = await fetch('http://localhost:5000/api/models/save-model', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          temp_model_id: tempModelId,
          user_id: userId,
          model_name: customModelName.trim(), // ✅ Pass custom model name to backend
        }),
      });

      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok) {
        if (ct.includes('application/json')) {
          const errJson = await resp.json();
          throw new Error(errJson.error || 'Failed to save model.');
        } else {
          const text = await resp.text();
          throw new Error(`Saving failed: ${text}`);
        }
      }

      const data = await resp.json();
      setSavedModelPath(data.saved_path);
      setModelSaved(true);
      setStatus(data.message || 'Model saved successfully!');
    } catch (err) {
      console.error('Save model error:', err);
      setError(err.message || 'Failed to save model.');
    }
  };

  return (
    <div className="min-h-screen h-full w-full p-8 bg-gradient-to-b from-black to-gray-900 text-white space-y-8">
      <h1 className="text-4xl font-bold">Model Builder</h1>

      <div className="space-y-6 max-w-5xl">
        {/* Dataset Selection */}
        <div>
          <label className="block mb-2 font-semibold">Select Dataset</label>
          <select
            className="w-full bg-gray-800 border border-gray-600 rounded-md p-2"
            value={selectedDataset?.id || ''}
            onChange={handleDatasetChange}
          >
            <option value="">-- Choose Dataset --</option>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.filename}
              </option>
            ))}
          </select>
        </div>

        {/* Preview Table */}
        {previewRows.length > 0 && (
          <div className="bg-gray-800 p-4 rounded-md">
            <h2 className="font-semibold mb-2">Dataset Preview (first 5 rows)</h2>
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr>
                    {Object.keys(previewRows[0]).map((col) => (
                      <th key={col} className="px-2 py-1 text-left text-gray-300">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-900/20' : ''}>
                      {Object.keys(previewRows[0]).map((col) => (
                        <td key={col} className="px-2 py-1">
                          {String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Task Type Selection */}
        {selectedDataset && (
          <div>
            <label className="block mb-2 font-semibold">Select Task Type</label>
            <div className="flex gap-4">
              {['Classification', 'Regression', 'Clustering'].map((task) => (
                <button
                  key={task}
                  onClick={() => {
                    setTaskType(task);
                    const firstAlgo = algorithmsByTask[task][0];
                    setSelectedAlgo(firstAlgo);
                    setParams(firstAlgo?.params.reduce((acc, p) => ({ ...acc, [p.name]: p.default }), {}) || {});
                    setMetrics(null);
                    setStatus('');
                    setModelSaved(false);
                  }}
                  className={`px-4 py-2 rounded-md border font-semibold ${
                    task === taskType ? 'border-orange-500 bg-orange-700' : 'border-gray-700 hover:border-orange-500 hover:bg-gray-800'
                  }`}
                  disabled={!selectedDataset}
                >
                  {task}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Algorithm Selection */}
        {taskType && (
          <div>
            <label className="block mb-2 font-semibold">Select Algorithm</label>
            <select
              className="w-full bg-gray-800 border border-gray-600 rounded-md p-2"
              value={selectedAlgo?.name || ''}
              onChange={onAlgoChange}
            >
              <option value="">-- Choose Algorithm --</option>
              {algorithmsByTask[taskType]?.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Target Variable Selection */}
        {selectedDataset && taskType !== 'Clustering' && (
          <div>
            <label className="block mb-2 font-semibold">Select Target Variable</label>
            <select
              className="w-full bg-gray-800 border border-gray-600 rounded-md p-2"
              value={targetVariable}
              onChange={(e) => setTargetVariable(e.target.value)}
            >
              <option value="">-- Choose Target --</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Hyperparameters */}
        {selectedAlgo && selectedAlgo.params.length > 0 && (
          <div>
            <h2 className="font-semibold mt-6 mb-2">Set Hyperparameters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedAlgo.params.map(({ name, label, type, step, default: defVal }) => (
                <div key={name}>
                  <label className="block mb-1">{label}</label>
                  <input
                    type={type}
                    step={step || 1}
                    value={params[name] ?? defVal}
                    min={type === 'number' ? 0 : undefined}
                    className="w-full bg-gray-800 border border-gray-600 rounded-md p-2 text-white"
                    onChange={(e) => handleParamChange(e, name)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improvements / Preprocessing */}
        <div className="bg-gray-800 p-4 rounded-md space-y-3">
          <h2 className="font-semibold">Improvements / Preprocessing (optional)</h2>

          <div className="flex gap-4 items-center">
            <label className="font-medium">Scaling</label>
            <select
              value={preprocess.scaling}
              onChange={(e) => handleScalingChange(e.target.value)}
              className="bg-gray-700 rounded-md p-2"
            >
              <option value="none">None</option>
              <option value="standard">Standardization (z-score)</option>
              <option value="minmax">Normalization (min-max)</option>
            </select>
          </div>

          <div className="flex gap-4 items-center">
            <label className="font-medium">Missing values</label>
            <select
              value={preprocess.imputation}
              onChange={(e) => handleImputeChange(e.target.value)}
              className="bg-gray-700 rounded-md p-2"
            >
              <option value="none">None (leave as-is)</option>
              <option value="mean">Impute with mean</option>
              <option value="median">Impute with median</option>
              <option value="drop">Drop rows with missing values</option>
            </select>
          </div>

          <div className="flex gap-4 items-center">
            <label className="font-medium">Encode categorical</label>
            <input type="checkbox" checked={preprocess.encodeCategorical} onChange={handleEncodeToggle} />
            <span className="text-sm text-gray-400">One-hot encode categorical features (recommended)</span>
          </div>
        </div>

        {/* Model Name Input */}
        {metrics && !modelSaved && (
          <div>
            <label className="block mb-2 font-semibold">Enter Model Name</label>
            <input
              type="text"
              className="w-full bg-gray-800 border border-gray-600 rounded-md p-2"
              placeholder="Enter a name for your model"
              value={customModelName}
              onChange={(e) => setCustomModelName(e.target.value)}
            />
          </div>
        )}

        {/* Train Button */}
        <div>
          <button
            onClick={startTraining}
            disabled={!selectedDataset || (taskType !== 'Clustering' && !targetVariable) || !selectedAlgo || training}
            className={`bg-gradient-to-r from-orange-600 to-orange-500 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition-transform ${
              training ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {training ? 'Training...' : 'Train Model'}
          </button>

          {/* Save Button */}
          {metrics && !modelSaved && (
            <button
              onClick={handleSaveModel}
              className="ml-4 bg-gradient-to-r from-green-600 to-green-500 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition-transform"
            >
              Save Model
            </button>
          )}
        </div>

        {/* Status & Errors */}
        {status && <p className="mt-4 text-lg">{status}</p>}
        {error && <p className="mt-4 text-red-400 text-lg">{error}</p>}

        {/* Metrics Display */}
        {metrics && (
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg max-w-4xl space-y-6">
            <h2 className="text-xl font-semibold">Performance Metrics</h2>

            {metrics.r2 !== undefined && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Regression Metrics</h3>
                <ul className="list-disc pl-5 space-y-1 text-white">
                  <li>R² Score: {Number(metrics.r2).toFixed(4)}</li>
                  <li>MSE: {Number(metrics.mse).toFixed(4)}</li>
                  <li>RMSE: {Number(metrics.rmse).toFixed(4)}</li>
                  <li>MAE: {Number(metrics.mae).toFixed(4)}</li>
                </ul>
              </div>
            )}

            {metrics.accuracy !== undefined && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Classification Metrics</h3>
                <ul className="list-disc pl-5 space-y-1 text-white">
                  <li>Accuracy: {Number(metrics.accuracy).toFixed(4)}</li>
                  <li>Precision: {Number(metrics.precision).toFixed(4)}</li>
                  <li>Recall: {Number(metrics.recall).toFixed(4)}</li>
                  <li>F1-Score: {Number(metrics.f1_score).toFixed(4)}</li>
                </ul>

                {metrics.confusion_matrix && (
                  <div className="mt-4">
                    <h4 className="font-semibold">Confusion Matrix</h4>
                    <table className="min-w-[200px] border border-gray-700 mt-2">
                      <tbody>
                        {metrics.confusion_matrix.map((row, idx) => (
                          <tr key={idx}>
                            {row.map((val, i) => (
                              <td key={i} className="border border-gray-700 px-3 py-1 text-center">
                                {val}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {metrics.silhouette_score !== undefined && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Clustering Metrics</h3>
                <ul className="list-disc pl-5 space-y-1 text-white">
                  <li>Silhouette Score: {Number(metrics.silhouette_score).toFixed(4)}</li>
                  <li>Davies-Bouldin Index: {Number(metrics.davies_bouldin).toFixed(4)}</li>
                  <li>Calinski-Harabasz Index: {Number(metrics.calinski_harabasz).toFixed(4)}</li>
                </ul>
              </div>
            )}

            <div className="pt-3">
              <p className="text-sm text-gray-300">
                If you're not satisfied with results, tweak preprocessing options above and retrain.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
