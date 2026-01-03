import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useUser } from '@supabase/auth-helpers-react';

export default function AuthenticationModal({ isOpen, onClose, mode }) {
  // mode: 'login' or 'register'
  const isSignUp = mode === 'register';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const user = useUser();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  if (!isOpen) return null;

  const handleAuth = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccess(true);
        alert('Sign up successful! Please check your email for a confirmation link.');
        onClose();
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccess(true);
        onClose();
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-8 w-full max-w-md text-white relative">
        <button onClick={onClose} className="absolute top-4 right-4 hover:text-orange-400">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center">{isSignUp ? 'Register' : 'Login'}</h2>
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block mb-1" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              className="w-full rounded px-3 py-2 text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block mb-1" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              className="w-full rounded px-3 py-2 text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}
          {success && <div className="text-green-500 text-sm">Success!</div>}

          <button
            type="submit"
            className="w-full bg-orange-600 hover:bg-orange-700 py-2 rounded font-semibold transition"
          >
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
