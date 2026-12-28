import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import './Pages.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ProfilePage = () => {
  const {
    profile,
    updateProfile,
    orders,
    cartCount,
    auth,
    logout,
    setLoginModalOpen,
  } = useStore();

  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    companyName: profile.companyName,
    gstin: profile.gstin,
    siteAddress: profile.siteAddress,
    city: profile.city,
    pincode: profile.pincode,
  });
  const [errors, setErrors] = useState({});

  const totalValue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Enter your full name.';
    if (!form.phone.trim()) nextErrors.phone = 'Enter a mobile number.';
    if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!form.siteAddress.trim()) nextErrors.siteAddress = 'Enter a primary delivery address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    updateProfile(form);
  };

  if (!auth.isLoggedIn) {
    return (
      <section className="ssc-page animate-view">
        <div className="container ssc-page-narrow">
          <div className="ssc-panel ssc-empty-panel">
            <h2 className="heading-5">Signed out</h2>
            <p className="body-6 ssc-muted">
              Sign in to manage site delivery addresses, GST billing details, and dispatch
              contacts.
            </p>
            <button
              type="button"
              className="btn btn-primary button-sm"
              onClick={() => setLoginModalOpen(true)}
            >
              Login
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="ssc-page animate-view">
      <div className="container">
        <div className="ssc-page-head">
          <div>
            <p className="caption-3 ssc-accent-text">Account</p>
            <h1 className="heading-2">Profile and sites</h1>
            <p className="body-6 ssc-muted">
              Maintain contact details, GSTIN, and saved unloading sites.
            </p>
          </div>
          <button type="button" className="btn btn-outline button-sm" onClick={logout}>
            Logout
          </button>
        </div>

        <div className="ssc-profile-layout">
          <aside className="ssc-profile-side">
            <div className="ssc-panel">
              <h2 className="heading-6">{profile.name}</h2>
              <p className="caption-2 ssc-muted ssc-panel-lead">{profile.companyName}</p>
              <div className="ssc-summary-rows">
                <div className="ssc-summary-item">
                  <span className="body-6 ssc-muted">Orders placed</span>
                  <span className="body-4 tabular">{orders.length}</span>
                </div>
                <div className="ssc-summary-item">
                  <span className="body-6 ssc-muted">Items in cart</span>
                  <span className="body-4 tabular">{cartCount}</span>
                </div>
                <div className="ssc-summary-item">
                  <span className="body-6 ssc-muted">Total order value</span>
                  <span className="body-4 tabular">{formatINR(totalValue)}</span>
                </div>
              </div>
            </div>

            <div className="ssc-panel">
              <h3 className="caption-3 ssc-muted ssc-panel-lead">Saved delivery sites</h3>
              <div className="ssc-sites-list">
                {profile.savedSites.map((site) => (
                  <div key={site.id} className="ssc-site-card">
                    <strong className="title-4">{site.label}</strong>
                    <p className="caption-2 ssc-muted">{site.address}</p>
                    <span className="caption-5 tabular ssc-muted">{site.contact}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <form className="ssc-panel ssc-form" onSubmit={handleSubmit} noValidate>
            <div>
              <h2 className="heading-6">Contact and billing details</h2>
              <p className="caption-2 ssc-muted">
                Keep your site supervisor number and GSTIN accurate for tax invoices.
              </p>
            </div>

            <div className="ssc-form-grid">
              <label className="ssc-field">
                <span className="caption-3 ssc-muted">Full name</span>
                <input
                  type="text"
                  className="body-6"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {errors.name && (
                  <span className="caption-4 field-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </label>

              <label className="ssc-field">
                <span className="caption-3 ssc-muted">Mobile number</span>
                <input
                  type="tel"
                  className="body-6 tabular"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                {errors.phone && (
                  <span className="caption-4 field-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </label>

              <label className="ssc-field">
                <span className="caption-3 ssc-muted">Email address</span>
                <input
                  type="email"
                  className="body-6"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && (
                  <span className="caption-4 field-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </label>

              <label className="ssc-field">
                <span className="caption-3 ssc-muted">Project or company name</span>
                <input
                  type="text"
                  className="body-6"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                />
              </label>

              <label className="ssc-field">
                <span className="caption-3 ssc-muted">City</span>
                <input
                  type="text"
                  className="body-6"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </label>

              <label className="ssc-field">
                <span className="caption-3 ssc-muted">PIN code</span>
                <input
                  type="text"
                  className="body-6 tabular"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </label>
            </div>

            <label className="ssc-field">
              <span className="caption-3 ssc-muted">GSTIN (optional)</span>
              <input
                type="text"
                className="body-6 data-code"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                placeholder="29ABCDE1234F1Z5"
              />
            </label>

            <label className="ssc-field">
              <span className="caption-3 ssc-muted">Primary site delivery address</span>
              <textarea
                rows={3}
                className="body-6"
                value={form.siteAddress}
                onChange={(e) => setForm({ ...form, siteAddress: e.target.value })}
              />
              {errors.siteAddress && (
                <span className="caption-4 field-error" role="alert">
                  {errors.siteAddress}
                </span>
              )}
            </label>

            <div>
              <button type="submit" className="btn btn-primary button-sm">
                Save changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
