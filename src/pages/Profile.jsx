import React, { useState, useEffect } from 'react';
import { useUser } from '@supabase/auth-helpers-react';
import { supabase } from '../supabaseClient';

export default function Profile() {
  const user = useUser();

  // Profile fields state
  const [fullName, setFullName] = useState('');
  const [studyField, setStudyField] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  // Edit mode toggle
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return;
      setLoading(true);
      setStatus(null);

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, study_field, phone_number, bio, location, avatar_url')
        .eq('id', user.id)
        .single();

      if (error) {
        setStatus('Error loading profile.');
      } else if (data) {
        setFullName(data.full_name || '');
        setStudyField(data.study_field || '');
        setPhoneNumber(data.phone_number || '');
        setBio(data.bio || '');
        setLocation(data.location || '');
        setAvatarUrl(data.avatar_url || '');
      }
      setLoading(false);
    }
    fetchProfile();
  }, [user]);

  const uploadAvatar = async (e) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setUploading(true);
    setStatus(null);
    const filePath = `${user.id}/${file.name}`;
    try {
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setAvatarUrl(data.publicUrl);
      setStatus('Avatar uploaded.');
    } catch (error) {
      setStatus('Error uploading avatar.');
    }
    setUploading(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setStatus(null);
    try {
      const updates = {
        id: user.id,
        full_name: fullName,
        study_field: studyField,
        phone_number: phoneNumber,
        bio,
        location,
        avatar_url: avatarUrl,
        updated_at: new Date(),
      };
      const { error } = await supabase.from('profiles').upsert(updates);
      if (error) {
        setStatus('Error updating profile: ' + error.message);
        return;
      }
      setStatus('Profile updated successfully.');
      setIsEditing(false);
    } catch (err) {
      setStatus('Unexpected error updating profile.');
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-lg text-gray-300">Loading profile...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-900 rounded-lg shadow-lg text-gray-100">
      <h2 className="text-3xl font-bold mb-6">Your Profile</h2>

      {isEditing ? (
        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="block mb-1 font-semibold" htmlFor="fullName">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
              required
              placeholder="Full Name"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold" htmlFor="studyField">
              Study Field
            </label>
            <input
              id="studyField"
              type="text"
              value={studyField}
              onChange={(e) => setStudyField(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="Your field of study"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold" htmlFor="phoneNumber">
              Phone Number
            </label>
            <input
              id="phoneNumber"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="+1234567890"
              pattern="[0-9+\-\s]*"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold" htmlFor="bio">
              Bio
            </label>
            <textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="Tell us about yourself"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold" htmlFor="location">
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="Your location"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold" htmlFor="avatar">
              Profile Photo
            </label>
            <input
              id="avatar"
              type="file"
              accept="image/*"
              onChange={uploadAvatar}
              disabled={uploading}
              className="w-full text-gray-200"
            />
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt="Profile Avatar"
                className="mt-4 w-28 h-28 rounded-full object-cover border border-gray-700"
              />
            )}
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 py-2 bg-orange-600 rounded font-semibold hover:bg-orange-700 transition"
            >
              {uploading ? 'Uploading...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex-1 py-2 border border-gray-600 rounded hover:bg-gray-800 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center space-x-6">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile Avatar"
                className="w-28 h-28 rounded-full object-cover border border-gray-700"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gray-700 flex items-center justify-center text-gray-400">
                No Photo
              </div>
            )}
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-3 bg-orange-600 rounded font-semibold hover:bg-orange-700 transition"
            >
              Edit Profile
            </button>
          </div>

          <div>
            <p>
              <span className="font-semibold">Full Name: </span> {fullName || '-'}
            </p>
            <p>
              <span className="font-semibold">Study Field: </span> {studyField || '-'}
            </p>
            <p>
              <span className="font-semibold">Phone Number: </span> {phoneNumber || '-'}
            </p>
            <p>
              <span className="font-semibold">Bio: </span> {bio || '-'}
            </p>
            <p>
              <span className="font-semibold">Location: </span> {location || '-'}
            </p>
          </div>
        </div>
      )}

      {status && <p className="mt-6 text-center text-orange-400 font-medium">{status}</p>}
    </div>
  );
}
