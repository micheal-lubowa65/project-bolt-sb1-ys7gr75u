import { useState, useEffect } from 'react';
import { LogIn, UserPlus, Loader2, ArrowLeft } from 'lucide-react';
import Button from '../components/Button';
import { useAuth } from '../contexts/AuthContext';

interface LoginProps {
  onNavigate: (page: string) => void;
  onLoginSuccess: () => void;
}

export default function Login({ onNavigate, onLoginSuccess }: LoginProps) {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('error=')) {
      const params = new URLSearchParams(hash.substring(1));
      const errorCode = params.get('error_code');
      const errorDesc = params.get('error_description');

      if (errorCode === 'otp_expired') {
        setError('The confirmation link has expired. Please sign up again or try signing in if you already confirmed your email.');
      } else if (errorDesc) {
        setError(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
      }

      window.history.replaceState(null, '', window.location.pathname + window.location.hash.split('?')[0]);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSignUp) {
        await signUp(formData.email, formData.password);
        setError('Account created successfully! If email confirmation is enabled, please check your email. Otherwise, you can sign in now.');
        setIsSignUp(false);
        setFormData({ email: '', password: '' });
      } else {
        await signIn(formData.email, formData.password);
        onLoginSuccess();
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-12">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-[#0047AB] hover:text-[#FFD700] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-[#0047AB] rounded-lg p-3">
              {isSignUp ? (
                <UserPlus className="w-6 h-6 text-white" />
              ) : (
                <LogIn className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#0047AB]">
                {isSignUp ? 'Create Admin Account' : 'Admin Login'}
              </h1>
              <p className="text-gray-600 text-sm">Access the admin dashboard</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@example.com"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#FFD700] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#FFD700] focus:outline-none"
              />
              <p className="text-sm text-gray-500 mt-1">Minimum 6 characters</p>
            </div>

            {error && (
              <div className={`${
                error.includes('created') ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
              } border px-4 py-3 rounded-lg text-sm`}>
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : isSignUp ? (
                <UserPlus className="w-5 h-5 mr-2" />
              ) : (
                <LogIn className="w-5 h-5 mr-2" />
              )}
              {isSubmitting ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-[#0047AB] hover:text-[#FFD700] text-sm font-semibold transition-colors"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">Admin Access</h3>
            <p className="text-sm text-blue-700">
              This login is for administrators only. Create an account to access the blog management dashboard.
            </p>
          </div>

          {error && error.includes('confirmation link') && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h3 className="font-semibold text-orange-800 mb-2">Email Link Expired?</h3>
              <p className="text-sm text-orange-700 mb-2">
                If your confirmation link expired, you have two options:
              </p>
              <ol className="text-sm text-orange-700 list-decimal list-inside space-y-1">
                <li>Try signing in - your email might already be confirmed</li>
                <li>Sign up again to receive a new confirmation email</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
