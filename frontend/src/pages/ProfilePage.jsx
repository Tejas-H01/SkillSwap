import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Save, Eye, EyeOff, User, MapPin, AlignLeft, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [availability, setAvailability] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  // Skills tag arrays
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [skillsWanted, setSkillsWanted] = useState([]);

  // Temp input fields for adding tags
  const [newOffer, setNewOffer] = useState('');
  const [newWant, setNewWant] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setLocation(user.location || '');
      setBio(user.bio || '');
      setAvailability(user.availability || '');
      setIsPublic(user.is_public);
      setSkillsOffered(user.skills_offered || []);
      setSkillsWanted(user.skills_wanted || []);
    }
  }, [user]);

  const handleAddOffer = (e) => {
    e.preventDefault();
    const val = newOffer.trim();
    if (val && !skillsOffered.some(s => s.toLowerCase() === val.toLowerCase())) {
      setSkillsOffered([...skillsOffered, val]);
    }
    setNewOffer('');
  };

  const handleRemoveOffer = (indexToRemove) => {
    setSkillsOffered(skillsOffered.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddWant = (e) => {
    e.preventDefault();
    const val = newWant.trim();
    if (val && !skillsWanted.some(s => s.toLowerCase() === val.toLowerCase())) {
      setSkillsWanted([...skillsWanted, val]);
    }
    setNewWant('');
  };

  const handleRemoveWant = (indexToRemove) => {
    setSkillsWanted(skillsWanted.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.put('/users/me', {
        name: name.trim() || null,
        location: location.trim() || null,
        bio: bio.trim() || null,
        availability: availability.trim() || null,
        is_public: isPublic,
        skills_offered: skillsOffered,
        skills_wanted: skillsWanted
      });
      
      if (res.data) {
        setSuccess('Profile updated successfully.');
        await refreshProfile();
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Error updating profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-6">
          <h3 className="text-xl font-extrabold text-slate-900">Manage Your Profile</h3>
          <p className="text-slate-500 text-xs mt-1">Configure your personal information, availability, and skills tags.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-sm font-semibold">
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Basic Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full rounded-lg border border-slate-350 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>Location</span>
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Pune, Maharashtra"
                  className="w-full rounded-lg border border-slate-350 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>Availability</span>
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="Weekends, evenings, flexible..."
                  className="w-full rounded-lg border border-slate-350 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>

              {/* Public toggle */}
              <div className="pt-2">
                <span className="block text-sm font-semibold text-slate-700 mb-2">Profile Visibility</span>
                <button
                  type="button"
                  onClick={() => setIsPublic(!isPublic)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                    isPublic 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-900' 
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {isPublic ? <Eye className="h-5 w-5 text-indigo-600" /> : <EyeOff className="h-5 w-5 text-slate-500" />}
                    <div className="text-left">
                      <span className="font-extrabold text-sm block">{isPublic ? 'Public Profile' : 'Private Profile'}</span>
                      <span className="text-[10px] text-slate-500 block">
                        {isPublic ? 'You will appear in browsing, searches, and matches.' : 'Hidden from searches and matching suggestions.'}
                      </span>
                    </div>
                  </div>
                  <div className={`h-5 w-8 rounded-full p-0.5 transition-colors ${isPublic ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                    <div className={`h-4 w-4 rounded-full bg-white transition-transform ${isPublic ? 'translate-x-3' : 'translate-x-0'}`} />
                  </div>
                </button>
              </div>
            </div>

            {/* Right Column: Bio */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <AlignLeft className="h-4 w-4 text-slate-400" />
                <span>Biography</span>
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share a short summary about your background, expertise, or exchange goals."
                className="w-full rounded-lg border border-slate-350 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-72 resize-none"
                maxLength={500}
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Skills Management */}
          <div className="space-y-6">
            <h4 className="text-md font-bold text-slate-900">Exchange Skills</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Offered Skills */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Skills Offered (You can teach these)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newOffer}
                    onChange={(e) => setNewOffer(e.target.value)}
                    placeholder="Java, DSA, UI/UX..."
                    className="flex-grow rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-550"
                  />
                  <button
                    type="button"
                    onClick={handleAddOffer}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg font-bold text-xs shadow-sm flex items-center justify-center transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2.5 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                  {skillsOffered.length > 0 ? (
                    skillsOffered.map((skill, index) => (
                      <span key={index} className="inline-flex items-center space-x-1 bg-white text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-md text-xs font-bold shadow-sm">
                        <span>{skill}</span>
                        <button type="button" onClick={() => handleRemoveOffer(index)} className="text-indigo-400 hover:text-indigo-600">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No skills offered yet.</span>
                  )}
                </div>
              </div>

              {/* Wanted Skills */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Skills Wanted (You want to learn these)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newWant}
                    onChange={(e) => setNewWant(e.target.value)}
                    placeholder="React, CSS, Figma..."
                    className="flex-grow rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-550"
                  />
                  <button
                    type="button"
                    onClick={handleAddWant}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg font-bold text-xs shadow-sm flex items-center justify-center transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2.5 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                  {skillsWanted.length > 0 ? (
                    skillsWanted.map((skill, index) => (
                      <span key={index} className="inline-flex items-center space-x-1 bg-white text-purple-700 border border-purple-100 px-2.5 py-1 rounded-md text-xs font-bold shadow-sm">
                        <span>{skill}</span>
                        <button type="button" onClick={() => handleRemoveWant(index)} className="text-purple-400 hover:text-purple-600">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No skills wanted yet.</span>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-sm flex items-center space-x-1.5 transition-colors disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
