import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import './SignupPage.css';

export const SignupPage = () => {
  const { login, navigate } = useStore();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [errors, setErrors] = useState({});

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrors((prev) => ({
        ...prev,
        phone: 'Enter a valid 10 digit phone number first.',
      }));
      return;
    }
    clearError('phone');
    setOtpSent(true);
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
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (otp.replace(/\D/g, '').length < 4) {
      nextErrors.otp = 'Enter the 4 to 6 digit OTP.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    login({ phone: phone.trim() });
    navigate('home');
  };

  return (
    <section className="ssc-signup-screen" aria-label="Sign up">
      <div className="ssc-signup-card">
        <h1 className="ssc-signup-heading">Sign up</h1>

        <form className="ssc-signup-form" onSubmit={handleSubmit} noValidate>
          <div className="ssc-signup-group">
            <label htmlFor="signup-phone" className="ssc-signup-label">
              Enter Phone Number
            </label>
            <input
              id="signup-phone"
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
            <label htmlFor="signup-password" className="ssc-signup-label">
              Enter Password
            </label>
            <input
              id="signup-password"
              type="password"
              className="ssc-signup-input"
              autoComplete="new-password"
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

          <div className="ssc-signup-group">
            <label htmlFor="signup-confirm" className="ssc-signup-label">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type="password"
              className="ssc-signup-input"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError('confirmPassword');
              }}
            />
            {errors.confirmPassword && (
              <p className="ssc-signup-error" role="alert">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div className="ssc-signup-group">
            <label htmlFor="signup-otp" className="ssc-signup-label">
              OTP
            </label>
            <div className="ssc-signup-otp-row">
              <input
                id="signup-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="ssc-signup-otp-input"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, ''));
                  clearError('otp');
                }}
              />
              <button
                type="button"
                className="ssc-signup-otp-btn"
                onClick={handleSendOtp}
              >
                {otpSent ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>
            {otpSent && !errors.otp && (
              <p className="ssc-signup-hint">OTP sent (use 1234 to preview).</p>
            )}
            {errors.otp && (
              <p className="ssc-signup-error" role="alert">
                {errors.otp}
              </p>
            )}
          </div>

          <button type="submit" className="ssc-signup-submit">
            signup
          </button>

          <button
            type="button"
            className="ssc-signup-back"
            onClick={() => navigate('login')}
          >
            Already have an account? login
          </button>
        </form>
      </div>
    </section>
  );
};
