import React, { useState, useEffect } from 'react';
import AuthenticationModal from './components/AuthenticationModal';

// Footer icons
import {
  UploadCloud,
  Cpu,
  Sliders,
  Rocket,
  Database,
  BarChart2,
  Cpu as CpuIcon,
  Sliders as SlidersIcon,
  BookOpen
} from 'lucide-react';

// Inline Footer component (replace if needed)
function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-gradient-to-tr from-black via-gray-900 to-black text-orange-400 py-10 mt-24 select-none">
      <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div>
          <h4 className="font-bold mb-3 text-white text-lg">Product</h4>
          <ul className="space-y-2 text-sm">
            <li>EDA Studio</li>
            <li>Model Builder</li>
            <li>Prediction Studio</li>
            <li>API Documentation</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3 text-white text-lg">Company</h4>
          <ul className="space-y-2 text-sm">
            <li>About Us</li>
            <li>Careers</li>
            <li>Press</li>
            <li>Partners</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3 text-white text-lg">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
            <li>Cookie Policy</li>
            <li>GDPR</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3 text-white text-lg">Resources</h4>
          <ul className="space-y-2 text-sm">
            <li>Documentation</li>
            <li>Tutorials</li>
            <li>Blog</li>
            <li>Support</li>
          </ul>
        </div>
        <div className="flex items-center justify-center text-white font-semibold copyright md:justify-end">
          &copy; {currentYear} ML Studio
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  // Auth modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Sample data
  const datasets = [
    { id: 1, name: 'Customer_Behavior.csv', size: '45.2 MB', uploaded: '2 days ago', rows: 15000, columns: 12, type: 'CSV' },
    { id: 2, name: 'Sales_Data_2024.xlsx', size: '23.1 MB', uploaded: '1 week ago', rows: 8500, columns: 8, type: 'XLSX' },
    { id: 3, name: 'Product_Reviews.json', size: '67.8 MB', uploaded: '2 weeks ago', rows: 25000, columns: 15, type: 'JSON' },
    { id: 4, name: 'Website_Traffic.csv', size: '12.5 MB', uploaded: '3 weeks ago', rows: 5200, columns: 6, type: 'CSV' },
  ];

  const savedModels = [
    { id: 1, name: 'Churn_Prediction_Model.pkl', size: '5.1 MB', created: '3 days ago', type: 'Model' },
    { id: 2, name: 'Sales_Forecast_Model.h5', size: '10.3 MB', created: '1 week ago', type: 'Model' },
  ];

  const features = [
    {
      id: 1,
      title: 'Dataset Management',
      description: 'Upload, preview, and manage datasets in multiple formats.',
      icon: <Database size={36} className="text-orange-400" />,
    },
    {
      id: 2,
      title: 'EDA Studio',
      description: 'Visualize feature correlations, outliers, and patterns.',
      icon: <BarChart2 size={36} className="text-orange-400" />,
    },
    {
      id: 3,
      title: 'No-Code Model Builder',
      description: 'Build and train ML models with drag-and-drop ease.',
      icon: <CpuIcon size={36} className="text-orange-400" />,
    },
    {
      id: 4,
      title: 'Prediction Studio',
      description: 'Deploy models and make real-time predictions.',
      icon: <SlidersIcon size={36} className="text-orange-400" />,
    },
    {
      id: 5,
      title: 'Learning Hub',
      description: 'Hands-on mini-projects and tutorials for practical ML skills.',
      icon: <BookOpen size={36} className="text-orange-400" />,
    },
  ];

  const workflowSteps = [
    { id: 1, title: 'Upload Dataset', description: 'Easily upload your CSV or Excel dataset.', icon: <UploadCloud size={48} className="text-orange-400" /> },
    { id: 2, title: 'Train Model', description: 'Select algorithm and train with no coding.', icon: <Cpu size={48} className="text-orange-400" /> },
    { id: 3, title: 'Tune & Save', description: 'Auto-tune hyperparameters and save your models.', icon: <Sliders size={48} className="text-orange-400" /> },
    { id: 4, title: 'Deploy & Predict', description: 'Deploy as API or predict anytime.', icon: <Rocket size={48} className="text-orange-400" /> },
  ];

  // Load spline-viewer script once
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@splinetool/viewer@1.10.45/build/spline-viewer.js';
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-orange-400 min-h-screen relative overflow-x-hidden">

      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-black bg-opacity-90 z-50 px-6 py-4 flex justify-between items-center text-white shadow-lg">
        <div className="font-bold text-2xl bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent select-none cursor-default">ML Studio</div>
        <div className="space-x-8 hidden md:flex">
          <a href="#home" className="hover:text-orange-300 transition">Home</a>
          <a href="#features" className="hover:text-orange-300 transition">Features</a>
          <a href="#learning" className="hover:text-orange-300 transition">Learning Hub</a>
        </div>
        <div className="space-x-4 hidden md:flex">
          <button onClick={() => openAuthModal('login')} className="hover:text-orange-300 transition font-semibold">Login</button>
          <button onClick={() => openAuthModal('register')} className="bg-gradient-to-r from-orange-600 to-yellow-500 px-5 py-2 rounded-xl text-black font-semibold hover:brightness-110 transition">
            Register
          </button>
        </div>
      </nav>

      <div className="h-16" /> {/* spacer for fixed nav */}

      {/* Hero Section */}
      <section id="home" className="min-h-screen flex flex-col md:flex-row items-center px-8 md:px-24 pt-24 relative z-10">
        <div className="flex-1 max-w-xl z-20 pr-8 space-y-8 animate-fadeInUp">
          <h1 className="text-6xl font-extrabold tracking-tight leading-tight text-white drop-shadow-lg">
            Your All-in-One <br />
            <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent select-text">Machine Learning</span>{' '}
            Platform
          </h1>
          <p className="text-lg text-orange-300 drop-shadow-md max-w-lg">
            Upload, Analyze, Build, and Predict — all in one place. Experience the future of machine learning with our intuitive platform.
          </p>
          <div className="flex space-x-5">
            <button onClick={() => openAuthModal('register')} className="flex items-center rounded-xl px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-500 text-black font-semibold shadow-lg hover:scale-110 focus:ring-4 focus:ring-orange-400 transition-transform duration-300 select-none">
              Get Started <span className="ml-2">→</span>
            </button>
            <button onClick={() => openAuthModal('login')} className="rounded-xl px-6 py-3 border-2 border-orange-500 bg-transparent text-orange-400 font-semibold hover:bg-orange-600 hover:text-black transition duration-300 select-none">
              Login
            </button>
          </div>
          <div className="mt-20 flex gap-14 text-white select-none">
            <div className="text-center">
              <div className="text-5xl font-extrabold drop-shadow-lg">10K+</div>
              <div className="text-orange-300 mt-1 tracking-wide">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-extrabold drop-shadow-lg">50K+</div>
              <div className="text-orange-300 mt-1 tracking-wide">Models Built</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-extrabold drop-shadow-lg">99.9%</div>
              <div className="text-orange-300 mt-1 tracking-wide">Uptime</div>
            </div>
          </div>
        </div>

        {/* Spline viewer absolute behind content */}
        <div className="absolute right-0 top-0 h-full w-1/2 pointer-events-none -z-10" style={{ minHeight: '700px' }}>
          <spline-viewer url="https://prod.spline.design/tcCu88RU1-H5jQhD/scene.splinecode" style={{ width: '100%', height: '100%' }} />
          <div className="absolute right-10 bottom-10 w-56 h-56 bg-gradient-to-tr from-orange-500 to-yellow-400 opacity-20 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Manage Your Resources */}
      <section id="resources" className="py-24 px-8 md:px-24 bg-gradient-to-br from-black via-gray-900 to-black text-white">
        <h2 className="text-4xl font-extrabold mb-12 text-center tracking-tight bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent select-none">
          Manage Your Resources
        </h2>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Dataset Table */}
          <div className="overflow-hidden rounded-xl border border-orange-600 shadow-lg bg-gray-900 bg-opacity-75">
            <table className="min-w-full border-collapse text-white">
              <thead>
                <tr className="border-b border-orange-600">
                  <th className="text-left px-6 py-4 text-lg font-semibold">File Name</th>
                  <th className="px-4 py-4 text-center font-semibold">Size</th>
                  <th className="px-4 py-4 text-center font-semibold">Rows</th>
                  <th className="px-4 py-4 text-center font-semibold">Columns</th>
                  <th className="px-6 py-4 text-center font-semibold">Uploaded</th>
                  <th className="px-4 py-4 text-center font-semibold">Type</th>
                </tr>
              </thead>
              <tbody>
                {datasets.map((ds, idx) => (
                  <tr key={ds.id} className={idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'}>
                    <td className="px-6 py-3 font-medium">{ds.name}</td>
                    <td className="text-center px-4 py-3">{ds.size}</td>
                    <td className="text-center px-4 py-3">{ds.rows.toLocaleString()}</td>
                    <td className="text-center px-4 py-3">{ds.columns}</td>
                    <td className="text-center px-6 py-3">{ds.uploaded}</td>
                    <td className="text-center px-4 py-3 text-orange-400 font-semibold">{ds.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Saved Models Table */}
          <div className="overflow-hidden rounded-xl border border-orange-600 shadow-lg bg-gray-900 bg-opacity-75">
            <table className="min-w-full border-collapse text-white">
              <thead>
                <tr className="border-b border-orange-600">
                  <th className="text-left px-6 py-4 text-lg font-semibold">Model Name</th>
                  <th className="px-6 py-4 text-center font-semibold">Size</th>
                  <th className="px-6 py-4 text-center font-semibold">Created</th>
                  <th className="px-6 py-4 text-center font-semibold">Type</th>
                </tr>
              </thead>
              <tbody>
                {savedModels.map((model, idx) => (
                  <tr key={model.id} className={idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-700'}>
                    <td className="px-6 py-3 font-medium">{model.name}</td>
                    <td className="text-center px-6 py-3">{model.size}</td>
                    <td className="text-center px-6 py-3">{model.created}</td>
                    <td className="text-center px-6 py-3 text-orange-400 font-semibold">{model.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-8 md:px-24 bg-gradient-to-br from-black via-gray-900 to-black text-white select-none">
        <h2 className="text-4xl font-extrabold mb-12 text-center tracking-tight bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
          Platform Features
        </h2>
        <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.id} className="bg-gray-900 bg-opacity-75 p-6 rounded-xl shadow hover:shadow-2xl hover:-translate-y-2 transition">
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2 text-white">{feature.title}</h3>
              <p className="text-orange-300">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-24 px-8 md:px-24 bg-gradient-to-br from-black via-gray-900 to-black text-white">
        <h2 className="text-4xl font-extrabold mb-12 text-center tracking-tight bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent select-none">
          How It Works
        </h2>
        <div className="max-w-5xl mx-auto grid md:grid-cols-4 gap-8">
          {workflowSteps.map(({ id, icon, title, description }) => (
            <div key={id} className="bg-gray-900 bg-opacity-75 p-6 rounded-xl shadow flex flex-col items-center hover:scale-105 transition-transform">
              {icon}
              <div className="mt-6 mb-2 font-bold text-lg text-orange-400">{title}</div>
              <div className="text-orange-300 text-center">{description}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Learning Hub (add your tutorials UI if you want) */}
      <section id="learning" className="py-24 px-8 md:px-24 bg-gradient-to-br from-black via-gray-900 to-black text-white">
        <h2 className="text-4xl font-extrabold mb-12 text-center tracking-tight bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent select-none">
          Learning Hub Preview
        </h2>
        <p className="max-w-4xl mx-auto mb-20 text-orange-300 text-center">
          Hands-on mini-projects and tutorials for practical ML skills.
        </p>
        {/* Add tutorial videos/cards here */}
      </section>

      {/* Footer */}
      <Footer />

      {/* Authentication Modal */}
      <AuthenticationModal
        isOpen={isAuthModalOpen}
        mode={authMode}
        onClose={closeAuthModal}
      />
    </div>
  );
}
