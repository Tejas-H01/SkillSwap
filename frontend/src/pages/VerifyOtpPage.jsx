import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Layers } from 'lucide-react';

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const { verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse query params
  const params = new URLSearchParams(location.search);
  const email = params.get('email') || '';
  const purpose = params.get('purpose') || 'REGISTRATION';

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await verifyOtp(email, purpose, otp);
      if (data.success) {
        navigate('/home');
      } else {
        setError(data.message || 'Verification failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError('');
    setSuccess('');
    try {
      const data = await resendOtp(email, purpose);
      if (data.success) {
        setSuccess('Verification code resent successfully.');
        setCooldown(45); // 45 seconds cooldown
      } else {
        setError(data.message || 'Resend failed.');
      }
    } catch (err) {
      if (err.response?.data?.errorCode === 'OTP_COOLDOWN') {
        const retryAfter = err.response.data.data?.retry_after || 45;
        setCooldown(retryAfter);
        setError(`Please wait ${retryAfter} seconds before requesting a new code.`);
      } else {
        setError(err.response?.data?.message || 'Error resending verification code.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex justify-center">
            <div className="bg-indigo-600 p-3 rounded-xl text-white">
              <Layers className="h-6 w-6" />
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
            Verify verification code
          </h2>
          <p className="mt-2 text-center text-sm text-slate-500">
            We sent a 6-digit verification code to <span className="font-bold text-slate-800">{email}</span>
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm" role="alert">
            {success}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="otp-code" className="block text-sm font-semibold text-slate-700 text-center mb-2">
              6-Digit Verification Code
            </label>
            <input
              id="otp-code"
              name="otp"
              type="text"
              required
              maxLength={6}
              className="appearance-none rounded-lg relative block w-full px-3 py-3 border border-slate-300 placeholder-slate-400 text-slate-900 text-center text-2xl font-extrabold tracking-widest focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-2xl"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>

          <div className="flex flex-col space-y-4">
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all shadow-sm"
            >
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>

            <button
              type="button"
              disabled={cooldown > 0}
              onClick={handleResend}
              className="text-indigo-600 hover:text-indigo-500 font-semibold text-sm disabled:opacity-50 transition-all text-center"
            >
              {cooldown > 0 ? `Resend Code in ${cooldown}s` : 'Resend Verification Code'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
