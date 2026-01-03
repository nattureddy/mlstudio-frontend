import React, { useEffect } from 'react';

export default function HeroSection({ onLoginClick, onRegisterClick }) {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://unpkg.com/@splinetool/viewer@1.10.45/build/spline-viewer.js';
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen px-8 md:px-24 bg-gradient-to-br from-black via-gray-900 to-black text-orange-400 pt-24 flex flex-col md:flex-row items-center overflow-hidden"
    >
      {/* Left Side Content */}
      <div className="flex-1 max-w-xl z-20 pr-8 space-y-8 animate-fadeInUp">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight text-white drop-shadow-lg">
          Your All-in-One <br />
          <span className="bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
            Machine Learning
          </span>{' '}
          Platform
        </h1>
        <p className="text-lg text-orange-200 drop-shadow-md">
          Upload, Analyze, Build, and Predict — all in one place. Experience the future of machine learning with our intuitive platform.
        </p>
        <div className="flex space-x-5">
          <button
            onClick={onRegisterClick}
            className="flex items-center rounded-xl px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-500 text-black font-semibold shadow-lg hover:scale-110 focus:ring-4 focus:ring-orange-400 transition-transform duration-300"
          >
            Get Started <span className="ml-2">→</span>
          </button>
          <button
            onClick={onLoginClick}
            className="rounded-xl px-6 py-3 border-2 border-orange-500 bg-transparent text-orange-400 font-semibold hover:bg-orange-600 hover:text-black transition duration-300"
          >
            Login
          </button>
        </div>
        {/* Stats Section */}
        <div className="mt-20 flex space-x-12 text-orange-300 select-none">
          <div className="text-center">
            <div className="text-4xl font-extrabold text-white drop-shadow-lg">10K+</div>
            <div>Active Users</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-extrabold text-white drop-shadow-lg">50K+</div>
            <div>Models Built</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-extrabold text-white drop-shadow-lg">99.9%</div>
            <div>Uptime</div>
          </div>
        </div>
      </div>

      {/* Directly embed Spline Viewer without separate card */}
      <spline-viewer
        url="https://prod.spline.design/tcCu88RU1-H5jQhD/scene.splinecode"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '50%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      />

      {/* Overlay blob glow */}
      <div className="pointer-events-none absolute right-0 bottom-10 w-56 h-56 bg-gradient-to-tr from-orange-500 to-yellow-400 opacity-20 rounded-full blur-3xl" />
    </section>
  );
}
