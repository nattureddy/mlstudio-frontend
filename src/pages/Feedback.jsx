import React, { useState } from 'react';
import { useUser } from '@supabase/auth-helpers-react';
import { supabase } from '../supabaseClient';

export default function Feedback() {
  const user = useUser();
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!feedback.trim()) {
      setStatus('Please enter your feedback.');
      return;
    }
    try {
      const { error } = await supabase.from('feedback').insert([
        {
          user_id: user.id,
          feedback,
          created_at: new Date(),
        },
      ]);
      if (error) throw error;
      setFeedback('');
      setStatus('Thank you for your feedback!');
    } catch (err) {
      setStatus('Error submitting feedback. Please try again.');
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Feedback</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full border rounded p-2 mb-2"
          rows={5}
          placeholder="Write your feedback here..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
        <button
          type="submit"
          className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
        >
          Submit
        </button>
      </form>
      {status && <p className="mt-2 text-sm">{status}</p>}
    </div>
  );
}
