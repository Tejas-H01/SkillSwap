import React, { useState } from 'react';
import { X, ArrowRightLeft, Star, Calendar } from 'lucide-react';
import SwapRequestModal from './SwapRequestModal';

export default function SkillMatchModal({ isOpen, onClose, match, onSuccess }) {
  const [requestOpen, setRequestOpen] = useState(false);

  if (!isOpen || !match) return null;

  const { user, match_score, skills_they_teach_me, skills_i_teach_them } = match;


  return (
    <>
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
          
          {/* Modal Header */}
          <div className="flex justify-between items-center bg-slate-50 border-b border-slate-100 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">Smart Reciprocal Match</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* User Profile Summary */}
            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 h-14 w-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-md flex-shrink-0">
                {user.name ? user.name[0].toUpperCase() : user.username[0].toUpperCase()}
              </div>
              <div className="flex-grow">
                <h4 className="text-xl font-extrabold text-slate-900">{user.name || user.username}</h4>
                <div className="text-sm text-slate-500 font-semibold">{user.location || "Location not set"}</div>
                
                {/* Rating display */}
                <div className="flex items-center space-x-1 mt-1 text-amber-500 font-bold text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{user.average_rating > 0 ? user.average_rating : "No ratings"}</span>
                  {user.ratings_count > 0 && (
                    <span className="text-xs text-slate-400 font-semibold">({user.ratings_count} reviews)</span>
                  )}
                </div>
              </div>
              
              {/* Trust badge */}
              {user.average_rating >= 4.0 && user.ratings_count >= 3 && (
                <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm">
                  Trusted Swapper
                </div>
              )}
            </div>

            {/* Reciprocal match visualization */}
            <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
              <div className="text-center font-extrabold text-indigo-700 text-xs uppercase tracking-wider mb-4">
                Reciprocal Match Details
              </div>

              <div className="grid grid-cols-5 items-center gap-2">
                <div className="col-span-2 text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">YOU</span>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-indigo-600 block">Teach</span>
                    {skills_i_teach_them.map((s) => (
                      <span key={s} className="inline-block bg-white text-slate-800 px-2.5 py-1 rounded-md text-xs font-bold shadow-sm border border-slate-200">{s}</span>
                    ))}
                  </div>
                </div>

                <div className="col-span-1 flex justify-center text-indigo-500">
                  <ArrowRightLeft className="h-6 w-6" />
                </div>

                <div className="col-span-2 text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">{user.name || user.username}</span>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-purple-600 block">Teaches</span>
                    {skills_they_teach_me.map((s) => (
                      <span key={s} className="inline-block bg-white text-slate-800 px-2.5 py-1 rounded-md text-xs font-bold shadow-sm border border-slate-200">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-indigo-100 pt-3 space-y-1">
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                  <span className="text-emerald-500">✓</span>
                  <span>They can teach what you want to learn: <span className="font-extrabold">{skills_they_teach_me.join(', ')}</span></span>
                </div>
                <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                  <span className="text-emerald-500">✓</span>
                  <span>You can teach what they want to learn: <span className="font-extrabold">{skills_i_teach_them.join(', ')}</span></span>
                </div>
              </div>
            </div>

            {/* Availability */}
            <div className="flex items-center space-x-2 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <Calendar className="h-4 w-4 text-indigo-500" />
              <span className="font-bold">Availability:</span>
              <span>{user.availability || "Not specified"}</span>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={onClose}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => setRequestOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-md hover:shadow-lg transition-all"
              >
                Send Swap Request
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded request trigger */}
      <SwapRequestModal
        isOpen={requestOpen}
        onClose={() => {
          setRequestOpen(false);
          onClose(); // close parent match details on trigger
        }}
        recipient={user}
        matchedSkills={{
          skills_they_teach_me,
          skills_i_teach_them
        }}
        onSuccess={onSuccess}
      />
    </>
  );
}
