import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Award, Shield, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="bg-slate-50 min-h-screen flex flex-col justify-between">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Layers className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-xl text-slate-900">SkillSwap</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="text-slate-600 hover:text-slate-900 font-semibold text-sm">Sign In</Link>
          <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-700 shadow-sm transition-all">Sign Up</Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex items-center justify-center py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl sm:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Swap Skills. <br className="hidden sm:inline" />
            <span className="text-indigo-600 bg-clip-text">Grow Together.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-medium">
            Teach what you know. Learn what you want. Find your perfect skill match and exchange knowledge for free.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/register"
              className="bg-indigo-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-700 shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
            >
              <span>Find Your Skill Match</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {/* Visual Concept representation */}
          <div className="mt-16 bg-white p-8 rounded-2xl shadow-md border border-slate-100 max-w-xl mx-auto">
            <div className="flex justify-between items-center space-x-4">
              <div className="text-left bg-indigo-50 p-4 rounded-xl flex-1 border border-indigo-100">
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider block mb-1">YOU TEACH</span>
                <span className="text-lg font-extrabold text-indigo-900 block">Java</span>
              </div>
              <div className="flex flex-col items-center justify-center">
                <span className="text-2xl">↔</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Smart Match</span>
              </div>
              <div className="text-right bg-purple-50 p-4 rounded-xl flex-1 border border-purple-100">
                <span className="text-xs font-bold text-purple-500 uppercase tracking-wider block mb-1">THEY TEACH</span>
                <span className="text-lg font-extrabold text-purple-900 block">React</span>
              </div>
            </div>
          </div>

          {/* Workflow steps */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="bg-indigo-50 h-10 w-10 rounded-lg flex items-center justify-center text-indigo-600 font-bold mb-4">1</div>
                <h3 className="font-bold text-lg text-slate-900">Create Profile</h3>
                <p className="text-slate-500 text-sm mt-2">Specify the skills you can teach and what you want to learn.</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="bg-indigo-50 h-10 w-10 rounded-lg flex items-center justify-center text-indigo-600 font-bold mb-4">2</div>
                <h3 className="font-bold text-lg text-slate-900">Get Matched</h3>
                <p className="text-slate-500 text-sm mt-2">Our algorithm finds people whose offers and wants match yours reciprocally.</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="bg-indigo-50 h-10 w-10 rounded-lg flex items-center justify-center text-indigo-600 font-bold mb-4">3</div>
                <h3 className="font-bold text-lg text-slate-900">Swap Skills</h3>
                <p className="text-slate-500 text-sm mt-2">Send request, agree on terms, learn and build your swap rating reputation!</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs">
        <p>&copy; {new Date().getFullYear()} SkillSwap. Built with React and FastAPI.</p>
      </footer>
    </div>
  );
}
