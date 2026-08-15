import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SwapRequestModal({ isOpen, onClose, recipient, matchedSkills, onSuccess }) {
  const { user } = useAuth();
  const [offeredSkill, setOfferedSkill] = useState('');
  const [wantedSkill, setWantedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && recipient && user) {
      setError('');
      setMessage('');
      
      // Determine pre-fill offered skill (Current user's offered skills)
      let defaultOffered = '';
      if (matchedSkills && matchedSkills.skills_i_teach_them && matchedSkills.skills_i_teach_them.length > 0) {
        defaultOffered = matchedSkills.skills_i_teach_them[0];
      } else if (user.skills_offered && user.skills_offered.length > 0) {
        defaultOffered = user.skills_offered[0];
      }
      setOfferedSkill(defaultOffered);

      // Determine pre-fill wanted skill (Recipient's offered skills / skills they teach me)
      let defaultWanted = '';
      if (matchedSkills && matchedSkills.skills_they_teach_me && matchedSkills.skills_they_teach_me.length > 0) {
        defaultWanted = matchedSkills.skills_they_teach_me[0];
      } else if (recipient.skills_offered && recipient.skills_offered.length > 0) {
        defaultWanted = recipient.skills_offered[0];
      }
      setWantedSkill(defaultWanted);
    }
  }, [isOpen, recipient, user, matchedSkills]);

  if (!isOpen || !recipient || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!offeredSkill || !wantedSkill) {
      setError('Please select both skills.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post('/swaps/', {
        receiver_id: recipient.id,
        sender_offered_skill: offeredSkill,
        sender_wanted_skill: wantedSkill,
        optional_message: message
      });
      if (res.data.success) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        setError(res.data.message || 'Failed to send request.');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Error sending swap request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center bg-slate-50 border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-extrabold text-slate-900">Send Swap Request</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-sm text-slate-600 mb-2">
            Propose a skill exchange with <span className="font-extrabold text-slate-800">{recipient.name || recipient.username}</span>.
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Skill you offer */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Your Offered Skill (You'll teach this)
            </label>
            {user.skills_offered && user.skills_offered.length > 0 ? (
              <select
                value={offeredSkill}
                onChange={(e) => setOfferedSkill(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="">-- Select offered skill --</option>
                {user.skills_offered.map((skill) => (
                  <option key={skill} value={skill}>{skill}</option>
                ))}
              </select>
            ) : (
              <div className="text-xs text-red-500 font-semibold bg-red-50 border border-red-100 p-2.5 rounded-lg">
                Please add offered skills to your profile first!
              </div>
            )}
          </div>

          {/* Skill you want */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Their Offered Skill (You want to learn this)
            </label>
            {recipient.skills_offered && recipient.skills_offered.length > 0 ? (
              <select
                value={wantedSkill}
                onChange={(e) => setWantedSkill(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="">-- Select skill to learn --</option>
                {recipient.skills_offered.map((skill) => (
                  <option key={skill} value={skill}>{skill}</option>
                ))}
              </select>
            ) : (
              <div className="text-xs text-slate-400 italic bg-slate-50 border border-slate-200 p-2.5 rounded-lg">
                Recipient does not list any offered skills.
              </div>
            )}
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Optional Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I'd love to swap my skill for yours. Let's connect!"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-24 resize-none"
              maxLength={500}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !offeredSkill || !wantedSkill}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow-sm transition-colors flex items-center space-x-1 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{loading ? 'Sending...' : 'Send Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
