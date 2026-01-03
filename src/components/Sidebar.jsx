import React from 'react';
import { BarChart2, Database, Cpu, Sliders, Target, BookOpen, MessageSquare, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Overview', icon: BarChart2 },
  { to: '/resource-manager', label: 'Resource Manager', icon: Database },
  { to: '/eda-studio', label: 'EDA Studio', icon: Cpu },
  { to: '/model-builder', label: 'Model Builder', icon: Sliders },
  { to: '/prediction-studio', label: 'Prediction Studio', icon: Target },
  { to: '/learning-hub', label: 'Learning Hub', icon: BookOpen },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  return (
    <nav className="w-64 min-h-screen bg-gradient-to-b from-black to-gray-900 p-6 text-gray-400">
      <h1 className="text-xl font-bold text-orange-600 mb-8">ML Studio</h1>
      <ul className="flex flex-col space-y-4">
        {links.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-2 rounded-md transition-colors ${
                  isActive ? 'bg-orange-600 text-white' : 'hover:bg-gray-700'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
