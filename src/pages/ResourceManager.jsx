import React, { useState, useEffect } from 'react';
import { Eye, Download, Trash2, X } from 'lucide-react';
import { supabase } from '../supabaseClient';

// Helper function to format bytes into a human-readable string
const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export default function ResourceManager() {
  const [datasets, setDatasets] = useState([]);
  const [models, setModels] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentDatasetName, setCurrentDatasetName] = useState('');

  async function getAccessToken() {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  // Fetch user datasets from backend
  async function fetchUserDatasets() {
    const token = await getAccessToken();
    if (!token) throw new Error('User not authenticated');
    const response = await fetch('http://localhost:5000/api/datasets', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Failed to fetch datasets');
    }
    const data = await response.json();
    return data.map(ds => ({
      id: ds.id,
      name: ds.filename,
      size: ds.size ? formatBytes(ds.size) : 'N/A',
      rows: ds.rows || 'N/A',
      columns: ds.columns || 'N/A',
      uploaded: new Date(ds.uploaded_at).toLocaleString(),
      storage_path: ds.storage_path,
    }));
  }

  // Fetch saved models from Supabase
  async function fetchUserModels() {
    try {
      const { data, error } = await supabase
        .from('saved_models')
        .select('id, model_name, storage_path, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const modelsWithSize = await Promise.all(
        data.map(async (model) => {
          // Get file metadata from Supabase storage
          const { data: fileData, error: storageError } = await supabase
            .storage
            .from('ml-models')
            .list('', { search: model.model_name });

          let size = 'N/A';
          if (!storageError && fileData && fileData.length > 0) {
            size = formatBytes(fileData[0].metadata.size);
          }

          return {
            id: model.id,
            name: model.model_name,
            size,
            created: new Date(model.created_at).toLocaleString(),
            storage_path: model.storage_path,
          };
        })
      );

      setModels(modelsWithSize);
    } catch (err) {
      console.error('Fetch models error:', err.message);
      setError('Failed to fetch models');
    }
  }

  async function uploadDatasetFile(file) {
    const token = await getAccessToken();
    if (!token) throw new Error('User not authenticated');

    const formData = new FormData();
    formData.append('dataset', file);

    const response = await fetch('http://localhost:5000/api/datasets/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Upload failed');
    }
    return response.json();
  }

  async function deleteDataset(id) {
    setMessage(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('User not authenticated');

      const response = await fetch(`http://localhost:5000/api/datasets/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Delete failed');
      }

      await loadDatasets();
      setMessage('Dataset deleted successfully.');
    } catch (err) {
      setError('Delete error: ' + err.message);
    }
  }

  // Delete model from Supabase
  async function deleteModel(model) {
    try {
      // Remove from Supabase storage
      const { error: storageError } = await supabase
        .storage
        .from('ml-models')
        .remove([model.storage_path]);

      if (storageError) throw storageError;

      // Remove entry from DB
      const { error: dbError } = await supabase
        .from('saved_models')
        .delete()
        .eq('id', model.id);

      if (dbError) throw dbError;

      setMessage(`Model "${model.name}" deleted successfully.`);
      fetchUserModels();
    } catch (err) {
      console.error('Delete model error:', err.message);
      setError(`Failed to delete model: ${err.message}`);
    }
  }

  async function handlePreview(datasetId, datasetName) {
    setError(null);
    setMessage(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('User not authenticated');

      const response = await fetch(`http://localhost:5000/api/datasets/preview/${datasetId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to fetch preview data.');
      }
      
      const data = await response.json();
      setPreviewData(data.preview);
      setCurrentDatasetName(datasetName);
      setShowPreviewModal(true);

    } catch (err) {
      setError(err.message);
    }
  }

  const handleDownload = (id) => {
    setMessage(`Downloading dataset with ID: ${id}.`);
    window.open(`http://localhost:5000/api/datasets/download/${id}`, '_blank');
  };

  // Download model from Supabase storage
  const handleDownloadModel = async (model) => {
    try {
      const { data, error } = await supabase
        .storage
        .from('ml-models')
        .createSignedUrl(model.storage_path, 60); // URL valid for 1 min

      if (error) throw error;

      window.open(data.signedUrl, '_blank');
    } catch (err) {
      console.error('Download model error:', err.message);
      setError('Failed to download model');
    }
  };

  async function loadDatasets() {
    setError(null);
    setMessage(null);
    try {
      const data = await fetchUserDatasets();
      setDatasets(data);
    } catch (err) {
      setError(err.message);
    }
  }
  
  useEffect(() => {
    loadDatasets();
    fetchUserModels();
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      await uploadDatasetFile(file);
      await loadDatasets();
      setMessage('Dataset uploaded successfully!');
    } catch (err) {
      setError(err.message);
    }
    setUploading(false);
  };

  return (
    <div className="p-6 space-y-10 min-h-screen bg-gradient-to-b from-black to-gray-900 text-white">
      <header>
        <h1 className="text-4xl font-bold mb-6">Resource Manager</h1>
      </header>

      {/* Upload Section */}
      <section className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-800 transition-colors">
        <p className="text-lg mb-2">Drag and drop your dataset here</p>
        <p className="text-sm text-gray-400">Supports CSV, Excel, JSON, and more</p>
        <input
          type="file"
          accept=".csv,.xlsx,.json"
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
          id="fileUploadInput"
        />
        <label
          htmlFor="fileUploadInput"
          className="mt-4 inline-block px-6 py-2 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full font-semibold text-black shadow-lg cursor-pointer hover:scale-105 transition-transform"
        >
          {uploading ? 'Uploading...' : 'Upload Dataset'}
        </label>
        {error && <p className="mt-2 text-red-500">{error}</p>}
        {message && <p className="mt-2 text-green-500">{message}</p>}
      </section>

      {/* Datasets Table */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Your Datasets</h2>
        {datasets.length === 0 ? (
          <p className="text-gray-400">No datasets uploaded yet.</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-600 text-gray-300">
                <th className="pb-3">Name</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Rows</th>
                <th className="pb-3">Columns</th>
                <th className="pb-3">Uploaded</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map(ds => (
                <tr key={ds.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="py-3">{ds.name}</td>
                  <td className="py-3">{ds.size}</td>
                  <td className="py-3">{ds.rows}</td>
                  <td className="py-3">{ds.columns}</td>
                  <td className="py-3">{ds.uploaded}</td>
                  <td className="py-3 space-x-3">
                    <button
                      title="Preview"
                      className="text-blue-400 hover:text-blue-600"
                      onClick={() => handlePreview(ds.id, ds.name)}
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      title="Download"
                      className="text-green-400 hover:text-green-600"
                      onClick={() => handleDownload(ds.id)}
                    >
                      <Download size={18} />
                    </button>
                    <button
                      title="Delete"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => deleteDataset(ds.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Models Table */}
      <section>
        <h2 className="text-2xl font-semibold mb-4">Your Models</h2>
        {models.length === 0 ? (
          <p className="text-gray-400">No models saved yet.</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-600 text-gray-300">
                <th className="pb-3">Name</th>
                <th className="pb-3">Size</th>
                <th className="pb-3">Created</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {models.map(model => (
                <tr key={model.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="py-3">{model.name}</td>
                  <td className="py-3">{model.size}</td>
                  <td className="py-3">{model.created}</td>
                  <td className="py-3 space-x-3">
                    <button
                      title="Download"
                      className="text-green-400 hover:text-green-600"
                      onClick={() => handleDownloadModel(model)}
                    >
                      <Download size={18} />
                    </button>
                    <button
                      title="Delete"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => deleteModel(model)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-11/12 max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">Preview: {currentDatasetName}</h2>
              <button onClick={() => setShowPreviewModal(false)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            <div className="overflow-auto flex-grow rounded-lg border border-gray-700">
              {previewData && previewData.length > 0 ? (
                <table className="min-w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-700/50 text-gray-300">
                      {Object.keys(previewData[0]).map((key) => (
                        <th key={key} className="p-3 border-r border-gray-600 font-semibold text-left sticky top-0 bg-gray-700/50">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/70 transition-colors">
                        {Object.values(row).map((value, idx) => (
                          <td key={idx} className="p-3 border-r border-gray-700 text-sm">{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="p-4 text-center text-gray-400">No preview data available.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
