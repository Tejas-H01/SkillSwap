import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Star, Calendar, ArrowRight, MessageSquare, AlertCircle } from 'lucide-react';
import SkillMatchModal from '../components/SkillMatchModal';
import SwapRequestModal from '../components/SwapRequestModal';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchSkill, setSearchSkill] = useState('');
  const [searchAvailability, setSearchAvailability] = useState('');
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [matchModalOpen, setMatchModalOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const fetchMatches = async () => {
    try {
      const res = await axios.get('/matches/');
      setMatches(res.data);
    } catch (err) {
      console.error("Error fetching matches", err);
    } finally {
      setLoadingMatches(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const params = {};
      if (searchSkill) params.skill = searchSkill;
      if (searchAvailability) params.availability = searchAvailability;

      const res = await axios.get('/users/', { params });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchMatches();
    fetchUsers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-xl z-50 text-sm font-semibold transition-all animate-in fade-in slide-in-from-bottom-5">
          {toastMessage}
        </div>
      )}

      {/* Hero Welcome banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight">Hello, {user?.name || user?.username}!</h2>
          <p className="mt-2 text-indigo-100 font-medium">
            Find members where they can teach something you want to learn, and you can teach something they want to learn. Let's make an exchange!
          </p>
        </div>
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center justify-center pointer-events-none pr-8">
          <Search className="h-64 w-64" />
        </div>
      </div>

      {/* Suggested for You Horizontal Row */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-extrabold text-slate-900">Suggested for You</h3>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Smart Matches</span>
        </div>

        {loadingMatches ? (
          <div className="flex space-x-4 overflow-x-auto pb-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex-shrink-0 w-80 bg-white border border-slate-200 rounded-2xl p-5 h-64 animate-pulse" />
            ))}
          </div>
        ) : matches.length > 0 ? (
          <div className="flex space-x-5 overflow-x-auto pb-6 pt-2 scroll-smooth">
            {matches.map((match, idx) => (
              <div
                key={match.user.id}
                onClick={() => {
                  setSelectedMatch(match);
                  setMatchModalOpen(true);
                }}
                className={`flex-shrink-0 w-80 premium-card p-6 select-none cursor-pointer flex flex-col justify-between h-72 stagger-${idx % 4} rounded-2xl`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 h-10 w-10 rounded-full flex items-center justify-center text-white font-extrabold shadow-sm">
                      {match.user.name ? match.user.name[0].toUpperCase() : match.user.username[0].toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight">{match.user.name || match.user.username}</h4>
                      <span className="text-[10px] text-slate-500 font-semibold">{match.user.location || "Location unlisted"}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 text-amber-500 text-xs font-bold bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    <span>{match.user.average_rating > 0 ? match.user.average_rating.toFixed(1) : "N/A"}</span>
                  </div>
                </div>

                {/* Match Mapping Visualization */}
                <div className="py-2 space-y-2 border-t border-b border-slate-100/80 my-3">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">YOU TEACH</div>
                  <div className="flex flex-wrap gap-1">
                    {match.skills_i_teach_them.slice(0, 2).map((s) => (
                      <span key={s} className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md text-[10px] font-bold">{s}</span>
                    ))}
                  </div>
                  <div className="flex justify-center text-indigo-400/80 my-1">
                    <span className="text-sm font-bold">⇅</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">THEY TEACH</div>
                  <div className="flex flex-wrap gap-1">
                    {match.skills_they_teach_me.slice(0, 2).map((s) => (
                      <span key={s} className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md text-[10px] font-bold">{s}</span>
                    ))}
                  </div>
                </div>

                {/* Compatibility Footer */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                    {match.match_score * 10}% Match
                  </span>
                  <div className="flex items-center space-x-1 text-slate-500 hover:text-indigo-650 font-bold text-[10px]">
                    <span>View Match</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-8 text-center text-slate-500 max-w-lg mx-auto shadow-sm">
            <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800">No Suggested Matches Yet</h4>
            <p className="text-xs text-slate-500 mt-1">
              Add more offered/wanted skills to your profile to let the platform find compatible exchanges.
            </p>
          </div>
        )}
      </section>

      {/* Search and Browse Section */}
      <section className="space-y-6">
        <h3 className="text-xl font-extrabold text-slate-900 border-b border-slate-200 pb-2">Browse Members</h3>

        {/* Filter Form */}
        <form onSubmit={handleSearchSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Search by Skill</label>
            <div className="relative">
              <input
                type="text"
                value={searchSkill}
                onChange={(e) => setSearchSkill(e.target.value)}
                placeholder="React, Java, UI/UX..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div className="w-full md:w-72">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Availability Filter</label>
            <input
              type="text"
              value={searchAvailability}
              onChange={(e) => setSearchAvailability(e.target.value)}
              placeholder="Weekends, evenings..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full md:w-32 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-bold text-sm shadow-sm transition-colors"
          >
            Search
          </button>
        </form>

        {/* Public Browsing Grid */}
        {loadingUsers ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-xl p-5 h-64 animate-pulse" />
            ))}
          </div>
        ) : users.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {users.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-72"
              >
                <div>
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-slate-100 h-10 w-10 rounded-full flex items-center justify-center text-slate-700 font-extrabold">
                        {item.name ? item.name[0].toUpperCase() : item.username[0].toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 leading-tight">{item.name || item.username}</h4>
                        <span className="text-xs text-slate-500 font-semibold">{item.location || "Location not set"}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-amber-500 text-sm font-bold">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span>{item.average_rating > 0 ? item.average_rating : "N/A"}</span>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-slate-600 line-clamp-2 mb-4 italic">
                    {item.bio || "No bio listed yet."}
                  </p>

                  {/* Skills tags */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase mr-1">Teaches:</span>
                      {item.skills_offered.slice(0, 3).map((s) => (
                        <span key={s} className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold">{s}</span>
                      ))}
                      {item.skills_offered.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-semibold">+{item.skills_offered.length - 3}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase mr-1">Wants:</span>
                      {item.skills_wanted.slice(0, 3).map((s) => (
                        <span key={s} className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-[10px] font-bold">{s}</span>
                      ))}
                      {item.skills_wanted.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-semibold">+{item.skills_wanted.length - 3}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer details & request trigger */}
                <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                  <div className="flex items-center space-x-1 text-[11px] text-slate-500 font-semibold">
                    <Calendar className="h-3 w-3 text-indigo-500" />
                    <span className="truncate max-w-[120px]">{item.availability || "Flexible"}</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedUser(item);
                      setRequestModalOpen(true);
                    }}
                    className="bg-slate-100 hover:bg-indigo-600 hover:text-white text-indigo-600 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all"
                  >
                    Send Swap Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800">No Members Found</h4>
            <p className="text-xs text-slate-500 mt-1">Try matching different skills or clear search parameters.</p>
          </div>
        )}
      </section>

      {/* Matching Modals */}
      <SkillMatchModal
        isOpen={matchModalOpen}
        onClose={() => setMatchModalOpen(false)}
        match={selectedMatch}
        onSuccess={() => {
          triggerToast('Swap request sent successfully!');
          fetchMatches();
        }}
      />

      <SwapRequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        recipient={selectedUser}
        onSuccess={() => {
          triggerToast('Swap request sent successfully!');
          fetchUsers();
        }}
      />
    </div>
  );
}
