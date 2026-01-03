import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient'; // Assuming this is needed for auth helper
import { useUser } from '@supabase/auth-helpers-react'; // Import to use the user token

// The component will now fetch the list of saved models from the backend
export default function PredictionStudio() {
  const user = useUser(); // Get user for auth token
  const [models, setModels] = useState([]); // State for fetched models
  const [selectedModel, setSelectedModel] = useState(null);
  const [featureValues, setFeatureValues] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function getAccessToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  // New function to fetch saved models
  const fetchModels = async () => {
    if (!user) return;
    setError(null);
    try {
      const token = await getAccessToken();
      const resp = await fetch('http://localhost:5000/api/models/saved-models', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        throw new Error('Failed to fetch saved models list.');
      }
      const data = await resp.json();
      setModels(data || []);
    } catch (err) {
      setError(err.message || 'Error loading saved models.');
      setModels([]);
    }
  };

  useEffect(() => {
    fetchModels();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // When model changes, reset feature values
  const handleModelChange = (e) => {
    const model = models.find((m) => m.id === Number(e.target.value));
    setSelectedModel(model);
    // Initialize feature values based on the model's required features
    const initialFeatures = {};
    model?.features.forEach((feat) => {
      initialFeatures[feat] = '';
    });
    setFeatureValues(initialFeatures);
    setPrediction(null);
    setError(null);
  };

  const handleFeatureChange = (feat, val) => {
    setFeatureValues((prev) => ({ ...prev, [feat]: val }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!selectedModel) {
      setError('Please select a model first.');
      return;
    }

    const featureKeys = selectedModel.features.map(f => f.name);
    const missing = featureKeys.some((feat) => !featureValues[feat]);
    if (missing) {
      setError('Please fill in all required feature values.');
      return;
    }

    setLoading(true);
    setPrediction(null);
    setError(null);

    try {
      const token = await getAccessToken();
      const payload = {
        modelId: selectedModel.id,
        featureData: featureValues,
        modelType: selectedModel.model_type,
        storagePath: selectedModel.storage_path, // Pass the storage path for easy access
        // Note: Actual feature names and types should be handled by the backend
      };

      const resp = await fetch('http://localhost:5000/api/models/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Prediction failed.');
      }

      setPrediction(data.prediction || 'N/A');

    } catch (err) {
      console.error('Prediction error:', err);
      setError(err.message || 'Failed to get prediction result.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-b from-black to-gray-900 text-white max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-bold">Prediction Studio</h1>

      {error && <p className="text-red-400 font-medium">{error}</p>}

      <div>
        <label className="block mb-2 font-semibold">Select Model</label>
        <select
          className="w-full bg-gray-800 border border-gray-600 rounded-md p-2"
          value={selectedModel?.id || ''}
          onChange={handleModelChange}
        >
          <option value="">-- Choose Model --</option>
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.model_name} ({model.model_type})
            </option>
          ))}
        </select>
      </div>

      {selectedModel && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold mb-2">Enter Feature Values ({selectedModel.model_type})</h2>
          <form onSubmit={handlePredict}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Render input fields based on the features metadata (names and types) */}
              {selectedModel.features.map((feat) => (
                <div key={feat.name}>
                  <label className="block mb-1">{feat.name} ({feat.type})</label>
                  <input
                    type={feat.type === 'number' ? 'number' : 'text'}
                    className="w-full bg-gray-800 border border-gray-600 rounded-md p-2 text-white"
                    placeholder={`Enter ${feat.name}`}
                    value={featureValues[feat.name] || ''}
                    onChange={e => handleFeatureChange(feat.name, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`mt-6 bg-gradient-to-r from-orange-600 to-orange-500 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition-transform ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading ? 'Predicting...' : 'Predict'}
            </button>
          </form>
        </div>
      )}

      {prediction && (
        <div className="mt-8 bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-semibold mb-3 text-orange-400">Prediction Result</h2>
          <p className="text-xl font-medium">{prediction}</p>
        </div>
      )}
    </div>
  );
}