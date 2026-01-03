import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Layers, Puzzle, Flame, Clock, LogOut } from 'lucide-react';
import { useUser } from '@supabase/auth-helpers-react';
import { useProgress } from '../contexts/ProgressContext';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const authUser = useUser();
  const { progress } = useProgress();

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      const currentUser = (authUser || data.session?.user) ?? null;

      if (!currentUser) {
        navigate('/');
      } else {
        setUser(currentUser);
        const namePart = currentUser.email.split('@')[0];
        setUsername(namePart.charAt(0).toUpperCase() + namePart.slice(1));
      }
      setLoading(false);
    }
    checkSession();
  }, [navigate, authUser]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  // Fallback values if progress isn't loaded yet
  const overallPercent = progress?.overallPercent ?? 0;
  const totalCompleted = progress?.totalCompleted ?? 0;
  const totalVideos = progress?.totalVideos ?? 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <p className="text-xl text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <h1 className="text-2xl font-semibold text-gray-400">
          Please log in to access the dashboard.
        </h1>
      </div>
    );
  }

  const datasetsCount = 12;
  const modelsCount = 8;
  const storageUsed = '2.4 GB';

  const recentActivities = [
    { id: 1, text: 'New model "Customer_Churn_Predictor" trained successfully', time: '2 hours ago' },
    { id: 2, text: 'Dataset "Sales_Data_2024.xlsx" uploaded', time: '1 day ago' },
  ];

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="flex justify-between items-center py-6">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-500 tracking-tight">
          Welcome, {username}!
        </h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-full px-6 py-2 bg-gradient-to-r from-orange-600 to-orange-500 text-white font-semibold shadow-2xl hover:scale-105 transition-transform"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
        <StatCard
          icon={<Layers className="mx-auto w-16 h-16 text-orange-400" />}
          label="Datasets"
          value={datasetsCount}
        />
        <StatCard
          icon={<Puzzle className="mx-auto w-16 h-16 text-orange-400" />}
          label="Models"
          value={modelsCount}
        />
        <StatCard
          icon={<Flame className="mx-auto w-16 h-16 text-orange-400" />}
          label="Learning Progress"
          value={`${overallPercent}%`}
        />
        <StatCard
          icon={<Clock className="mx-auto w-16 h-16 text-orange-400" />}
          label="Storage Used"
          value={storageUsed}
        />
      </div>

      {/* Charts and Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-gray-400">
        <ChartCard title="Dataset Growth" subtitle="Monthly dataset uploads" />
        <ChartCard title="Model Performance" subtitle="Accuracy distribution" />
        <ProgressCard
          title="Learning Progress"
          percentage={overallPercent}
          completedCount={totalCompleted}
          totalCount={totalVideos}
        />
      </div>

      {/* Recent Activity */}
      <section className="bg-gray-800 rounded-xl p-6 shadow-2xl backdrop-filter backdrop-blur-sm bg-opacity-30 border border-gray-700">
        <h2 className="text-3xl font-bold mb-5 text-orange-400">Recent Activity</h2>
        <ul className="space-y-4">
          {recentActivities.map(({ id, text, time }) => (
            <li
              key={id}
              className="flex justify-between items-center p-4 rounded-lg bg-gray-700/50 hover:bg-gray-700/70 transition-colors"
            >
              <span className="text-lg font-light">{text}</span>
              <time className="text-sm text-gray-400">{time}</time>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="p-8 rounded-2xl bg-gray-800/50 backdrop-filter backdrop-blur-sm border border-gray-700 shadow-2xl transform hover:scale-105 transition-transform duration-300">
      <div className="flex items-center justify-center mb-4">
        {icon}
      </div>
      <div className="text-4xl font-extrabold text-white">{value}</div>
      <div className="text-xl mt-2 text-gray-300">{label}</div>
    </div>
  );
}

function ChartCard({ title, subtitle }) {
  return (
    <div className="p-6 h-64 border-2 border-dashed border-gray-600 rounded-xl flex flex-col items-center justify-center bg-gray-800/50 backdrop-filter backdrop-blur-sm shadow-2xl">
      <div className="text-2xl font-semibold text-gray-200">{title}</div>
      <div className="text-base text-gray-400 mt-2">{subtitle}</div>
      <div className="mt-8 italic text-gray-500">Chart Integration</div>
    </div>
  );
}

function ProgressCard({ title, percentage, completedCount, totalCount }) {
  return (
    <div className="p-6 rounded-xl bg-gray-800/50 backdrop-filter backdrop-blur-sm border border-gray-700 shadow-2xl">
      <div className="mb-4 text-2xl font-semibold text-gray-200">{title}</div>
      <div className="w-full bg-gray-700 rounded-full h-8">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-orange-500 to-amber-400"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="mt-4 text-right font-bold text-lg text-orange-400">
        {percentage}% ({completedCount} / {totalCount} videos)
      </div>
    </div>
  );
}
