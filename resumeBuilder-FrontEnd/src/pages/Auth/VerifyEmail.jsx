import { useEffect, useState } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import { verifyEmail, resendVerificationEmail } from '../../api/authApi';
import { CheckCircle2, XCircle, Mail, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar/Navbar';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get('token');
  const emailFromState = location.state?.email;

  const [status, setStatus] = useState(token ? 'verifying' : 'pending'); // verifying | success | error | pending
  const [resendEmail, setResendEmail] = useState(emailFromState || '');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (token) {
      handleVerify();
    }
  }, [token]);

  const handleVerify = async () => {
    try {
      await verifyEmail(token);
      setStatus('success');
    } catch (err) {
      setStatus('error');
    }
  };

  const handleResend = async () => {
    if (!resendEmail) {
      toast.error('Please enter your email');
      return;
    }
    setResending(true);
    try {
      await resendVerificationEmail(resendEmail);
      toast.success('Verification email sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend email');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-beige via-cream to-sand/30">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16 min-h-[calc(100vh-64px)]">
        <div className="w-full max-w-md animate-slide-up">
          <div className="card p-8 text-center">
            {status === 'verifying' && (
              <>
                <Loader2 size={48} className="text-brown mx-auto mb-4 animate-spin" />
                <h2 className="font-serif text-2xl font-semibold text-espresso mb-2">Verifying your email…</h2>
                <p className="text-warm-gray text-sm">Please wait while we confirm your email address.</p>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-green-600" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-espresso mb-2">Email Verified!</h2>
                <p className="text-warm-gray text-sm mb-6">Your account is now active. You can start building resumes.</p>
                <Link to="/login" className="btn-primary inline-block">
                  Sign In
                </Link>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XCircle size={32} className="text-red-500" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-espresso mb-2">Verification Failed</h2>
                <p className="text-warm-gray text-sm mb-6">The link may have expired or is invalid. Request a new one below.</p>
                <div className="space-y-3">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    className="input-field"
                    placeholder="Enter your email"
                  />
                  <button onClick={handleResend} disabled={resending} className="btn-primary w-full">
                    {resending ? 'Sending…' : 'Resend Verification Email'}
                  </button>
                </div>
              </>
            )}

            {status === 'pending' && (
              <>
                <div className="w-16 h-16 bg-beige rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail size={32} className="text-brown" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-espresso mb-2">Check your email</h2>
                <p className="text-warm-gray text-sm mb-6">
                  We've sent a verification link to <strong className="text-espresso">{emailFromState || 'your email'}</strong>. 
                  Click the link to activate your account.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    className="input-field"
                    placeholder="Enter your email to resend"
                  />
                  <button onClick={handleResend} disabled={resending} className="btn-secondary w-full">
                    {resending ? 'Sending…' : 'Resend Verification Email'}
                  </button>
                </div>
                <p className="mt-4 text-xs text-warm-gray">
                  Already verified?{' '}
                  <Link to="/login" className="text-brown font-medium">Sign in</Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
