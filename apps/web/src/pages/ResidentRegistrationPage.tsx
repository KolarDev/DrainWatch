import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { ErrorNotice, SuccessNotice } from '../components/ui/PageStates';
import { TextField } from '../components/ui/TextField';
import { authApi } from '../services/authApi';
import { errorMessage } from '../utils/errors';
import { useUIStore } from '../store/uiStore';

export function ResidentRegistrationPage() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const addToast = useUIStore((state) => state.addToast);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setSuccess('');
    const data = new FormData(form);
    try {
      await authApi.registerResident({
        email: String(data.get('email')),
        password: String(data.get('password')),
      });
      setSuccess('Your account is ready. Sign in to continue.');
      addToast({ tone: 'success', message: 'Account created successfully.' });
      form.reset();
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  return (
    <AuthLayout
      eyebrow="Join your community"
      title="Make local action count."
      description="Create a resident account to report flooding, blocked drains, or illegal dumping and follow what happens next."
    >
      <span className="eyebrow">Resident account</span>
      <h2>Create your account</h2>
      <p className="auth-intro">It takes a moment to get started.</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {success && <SuccessNotice>{success}</SuccessNotice>}
      <form className="form-stack" onSubmit={submit}>
        <TextField label="Email address" name="email" type="email" autoComplete="email" required />
        <TextField
          label="Password"
          name="password"
          type="password"
          minLength={10}
          autoComplete="new-password"
          hint="Use at least 10 characters."
          required
        />
        <Button className="form-submit">Create account</Button>
      </form>
      <div className="auth-switch">
        <span>Already registered?</span>
        <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
