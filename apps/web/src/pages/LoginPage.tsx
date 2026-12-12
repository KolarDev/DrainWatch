import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { ErrorNotice } from '../components/ui/PageStates';
import { TextField } from '../components/ui/TextField';
import { authApi } from '../services/authApi';
import { useAuthStore } from '../store/authStore';
import { errorMessage } from '../utils/errors';
import { useUIStore } from '../store/uiStore';

export function LoginPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const addToast = useUIStore((state) => state.addToast);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const result = await authApi.login({
        email: String(data.get('email')),
        password: String(data.get('password')),
      });
      setSession(result.token, result.user);
      addToast({ tone: 'success', message: 'Welcome back to DrainWatch.' });
      navigate('/workspace');
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Good to see you again."
      description="Sign in to follow reports, manage cleanups, or coordinate environmental response in your community."
    >
      <span className="eyebrow">Your DrainWatch account</span>
      <h2>Sign in</h2>
      <p className="auth-intro">Enter the email and password linked to your account.</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <form className="form-stack" onSubmit={submit}>
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          required
        />
        <Button className="form-submit">Sign in</Button>
      </form>
      <div className="auth-switch">
        <span>New to DrainWatch?</span>
        <Link to="/register">Create a resident account</Link>
        <Link to="/register-agency">Register an agency</Link>
      </div>
    </AuthLayout>
  );
}
