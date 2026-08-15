import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { UserX, ShieldAlert, Trash2, ArrowLeft, Users, Tag, AlertCircle } from 'lucide-react';

export default function AdminPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [error, setError] = useState('');

  useEffect(() => {
    // Block non-admins early
    if (user && !user.is_admin) {
      navigate('/home');
    }
  }, [user, navigate]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'users') {
        const res = await axios.get('/admin/users');
        setUsers(res.data);
      } else {
        const res = await axios.get('/admin/skills');
        setSkills(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.is_admin) {
      fetchData();
    }
  }, [activeTab, user]);

  const handleBanToggle = async (userId, username, currentBannedStatus) => {
    const action = currentBannedStatus ? 'unban' : 'ban';
    if (!confirm(`Are you sure you want to ${action} user ${username}?`)) return;

    try {
      const res = await axios.patch(`/admin/users/${userId}/ban`, {
        is_banned: !currentBannedStatus
      });
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Error toggling user ban.');
    }
  };

  const handleDeleteSkill = async (skillId, skillName) => {
    if (!confirm(`Are you sure you want to remove the skill listing: "${skillName}"?`)) return;

    try {
      const res = await axios.delete(`/admin/skills/${skillId}`);
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Error deleting skill listing.');
    }
  };

  if (!user || !user.is_admin) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center space-x-3">
          <div className="bg-red-50 p-3 rounded-xl border border-red-100 text-red-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">Administrator Console</h3>
            <p className="text-slate-500 text-xs mt-1">Moderate users, ban accounts, and delete inappropriate skill listings.</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center space-x-1.5 ${
              activeTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Users</span>
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center space-x-1.5 ${
              activeTab === 'skills' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Tag className="h-4 w-4" />
            <span>Skills</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Main Content Area */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 font-semibold animate-pulse">Loading data...</div>
        ) : activeTab === 'users' ? (
          
          /* Users Table */
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Username</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className={u.is_banned ? 'bg-red-50/30' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-semibold">#{u.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-extrabold text-slate-900">{u.username}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-650">{u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.is_admin ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
                        {u.is_admin ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.is_banned ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {u.is_banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold">
                      {u.id !== user.id ? (
                        <button
                          onClick={() => handleBanToggle(u.id, u.username, u.is_banned)}
                          className={`px-3 py-1.5 rounded-lg border font-bold ${
                            u.is_banned 
                              ? 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200' 
                              : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                          }`}
                        >
                          {u.is_banned ? 'Unban Account' : 'Ban Account'}
                        </button>
                      ) : (
                        <span className="text-slate-400 italic">Self</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
        ) : (
          
          /* Skills Table */
          <div className="overflow-x-auto">
            {skills.length > 0 ? (
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Owner</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Skill Name</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Listing Type</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200 text-sm">
                  {skills.map((s) => (
                    <tr key={s.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-semibold">#{s.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap font-extrabold text-slate-900">{s.username}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-700 font-bold">{s.skill_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${s.skill_type === 'offered' ? 'bg-indigo-50 text-indigo-700' : 'bg-purple-50 text-purple-700'}`}>
                          {s.skill_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDeleteSkill(s.id, s.skill_name)}
                          className="text-red-600 hover:text-red-900 hover:bg-red-50 p-2 rounded-lg transition-colors inline-flex items-center space-x-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="text-xs font-bold">Remove</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-500 flex flex-col items-center">
                <AlertCircle className="h-8 w-8 text-slate-400 mb-2" />
                <h4 className="font-bold">No Skill Listings</h4>
                <p className="text-xs text-slate-400 mt-1">There are no skills created on the platform yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
