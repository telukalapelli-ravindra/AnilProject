import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BrandBrickMark, CloseIcon } from './Icons';
import '../pages/Pages.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginModal = () => {
  const { loginModalOpen, setLoginModalOpen, login, profile } = useStore();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!loginModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLoginModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loginModalOpen, setLoginModalOpen]);

  if (!loginModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (mode === 'signup' && !name.trim()) nextErrors.name = 'Enter your full name.';
    if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (mode === 'signup' && !phone.trim()) nextErrors.phone = 'Enter your mobile number.';
    if (password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    login({
      name: mode === 'signup' ? name.trim() : profile.name,
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  return (
    <div
      className="ssc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Account login"
      onClick={() => setLoginModalOpen(false)}
    >
      <div className="ssc-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ssc-icon-btn ssc-modal-close"
          onClick={() => setLoginModalOpen(false)}
          aria-label="Close"
        >
          <CloseIcon size={17} />
        </button>

        <div className="ssc-modal-head">
          <BrandBrickMark size={28} />
          <h2 className="heading-6">Shri Someshwara Constructions</h2>
          <p className="caption-2 ssc-muted">
            Sign in to manage site deliveries, billing, and orders.
          </p>
        </div>

        <div className="ssc-seg-tabs ssc-modal-tabs">
          <button
            type="button"
            className={`ssc-seg-tab button-sm ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrors({});
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`ssc-seg-tab button-sm ${mode === 'signup' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('signup');
              setErrors({});
            }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="ssc-form">
          {mode === 'signup' && (
            <label className="ssc-field">
              <span className="caption-3 ssc-muted">Full name</span>
              <input
                type="text"
                className="body-6"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
              {errors.name && (
                <span className="caption-4 field-error" role="alert">
                  {errors.name}
                </span>
              )}
            </label>
          )}

          <label className="ssc-field">
            <span className="caption-3 ssc-muted">Email address</span>
            <input
              type="email"
              className="body-6"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
            {errors.email && (
              <span className="caption-4 field-error" role="alert">
                {errors.email}
              </span>
            )}
          </label>

          {mode === 'signup' && (
            <label className="ssc-field">
              <span className="caption-3 ssc-muted">Mobile number</span>
              <input
                type="tel"
                className="body-6 tabular"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 11223"
              />
              {errors.phone && (
                <span className="caption-4 field-error" role="alert">
                  {errors.phone}
                </span>
              )}
            </label>
          )}

          <label className="ssc-field">
            <span className="caption-3 ssc-muted">Password</span>
            <input
              type="password"
              className="body-6"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
            />
            {errors.password && (
              <span className="caption-4 field-error" role="alert">
                {errors.password}
              </span>
            )}
          </label>

          <button type="submit" className="btn btn-primary button-md ssc-full-btn">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};
