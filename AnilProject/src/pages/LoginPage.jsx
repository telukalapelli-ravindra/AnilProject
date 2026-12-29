import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import './SignupPage.css';

export const LoginPage = () => {
  const { login, navigate } = useStore();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    const nextErrors = {};

    if (digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10 digit phone number.';
    }
    if (password.trim().length < 4) {
      nextErrors.password = 'Enter a password of at least 4 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    login({ phone: phone.trim() });
    navigate('home');
  };

  return (
    <section className="ssc-signup-screen" aria-label="Login">
      <div className="ssc-signup-card">
        <h1 className="ssc-signup-heading">Login</h1>

        <form className="ssc-signup-form" onSubmit={handleSubmit} noValidate>
          <div className="ssc-signup-group">
            <label htmlFor="login-phone" className="ssc-signup-label">
              Enter Phone Number
            </label>
            <input
              id="login-phone"
              type="tel"
              className="ssc-signup-input"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearError('phone');
              }}
            />
            {errors.phone && (
              <p className="ssc-signup-error" role="alert">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="ssc-signup-group">
            <label htmlFor="login-password" className="ssc-signup-label">
              Enter Password
            </label>
            <input
              id="login-password"
              type="password"
              className="ssc-signup-input"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError('password');
              }}
            />
            {errors.password && (
              <p className="ssc-signup-error" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="ssc-signup-submit">
            login
          </button>

          <p className="ssc-auth-switch">
            New? Create account{' '}
            <a
              href="#signup"
              className="ssc-auth-link"
              onClick={(e) => {
                e.preventDefault();
                navigate('signup');
              }}
            >
              sign up
            </a>
          </p>
        </form>
      </div>
    </section>
  );
};
