import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import { CheckIcon, MinusIcon, PlusIcon, TrashIcon } from '../components/Icons';
import './Pages.css';

export const CartPage = () => {
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    profile,
    placeOrder,
    navigate,
  } = useStore();

  const [deliveryAddress, setDeliveryAddress] = useState(profile.siteAddress);
  const [paymentMethod, setPaymentMethod] = useState('Pay on Delivery');
  const [notes, setNotes] = useState('');
  const [addressError, setAddressError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const deliveryFee = cart.length === 0 ? 0 : cartSubtotal >= 40000 ? 0 : 950;
  const grandTotal = cartSubtotal + deliveryFee;

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim() || deliveryAddress.trim().length < 10) {
      setAddressError('Enter a complete delivery site address with landmark and PIN code.');
      return;
    }
    setAddressError('');
    const order = placeOrder({ deliveryAddress: deliveryAddress.trim(), paymentMethod, notes });
    if (order) setPlacedOrder(order);
  };

  if (placedOrder) {
    return (
      <section className="ssc-page animate-view">
        <div className="container ssc-page-narrow">
          <div className="ssc-panel">
            <div className="ssc-confirm-row caption-3">
              <CheckIcon size={16} weight="bold" />
              <span>Order confirmed</span>
            </div>
            <h1 className="heading-3 data-code">{placedOrder.id}</h1>
            <p className="body-6 ssc-muted ssc-panel-lead">
              Your material order is logged. Dispatch staff will call your site contact to
              confirm the vehicle slot.
            </p>

            <div className="ssc-summary-rows">
              <div className="ssc-summary-item">
                <span className="body-6 ssc-muted">Line items</span>
                <span className="body-4 tabular">{placedOrder.items.length}</span>
              </div>
              <div className="ssc-summary-item">
                <span className="body-6 ssc-muted">Delivery site</span>
                <span className="body-4">{placedOrder.deliveryAddress}</span>
              </div>
              <div className="ssc-summary-item">
                <span className="body-6 ssc-muted">Payment preference</span>
                <span className="body-4">{placedOrder.paymentMethod}</span>
              </div>
              <div className="ssc-summary-item">
                <span className="body-6 ssc-muted">Estimated total</span>
                <span className="title-2 tabular">{formatINR(placedOrder.total)}</span>
              </div>
            </div>

            <div className="ssc-action-pair">
              <button
                type="button"
                className="btn btn-primary button-sm"
                onClick={() => navigate('orders')}
              >
                Track order
              </button>
              <button
                type="button"
                className="btn btn-outline button-sm"
                onClick={() => navigate('home')}
              >
                Back to catalog
              </button>
            </div>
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
            <p className="caption-3 ssc-accent-text">Site dispatch</p>
            <h1 className="heading-2">Material cart</h1>
            <p className="body-6 ssc-muted">
              Review quantities, pick a delivery site, and schedule dispatch.
            </p>
          </div>
          <div className="ssc-action-pair">
            <button
              type="button"
              className="btn btn-outline button-sm"
              onClick={() => navigate('home')}
            >
              Add materials
            </button>
            {cart.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost button-sm"
                onClick={clearCart}
              >
                Clear cart
              </button>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="ssc-panel ssc-empty-panel">
            <h2 className="heading-5">Your cart is empty</h2>
            <p className="body-6 ssc-muted">
              Select bricks, Fe 550D TMT bars, or cement from the yard catalog to prepare a
              dispatch list.
            </p>
            <button
              type="button"
              className="btn btn-primary button-sm"
              onClick={() => navigate('home', 'catalog-workspace')}
            >
              Browse materials
            </button>
          </div>
        ) : (
          <div className="ssc-cart-layout">
            <div className="ssc-cart-list">
              {cart.map((item) => (
                <article key={item.key} className="ssc-cart-card">
                  <div className="ssc-cart-item-main">
                    <img src={item.image} alt={item.name} className="ssc-cart-thumb" />
                    <div>
                      <p className="caption-4 data-code ssc-muted">{item.sku}</p>
                      <h3 className="title-3">{item.name}</h3>
                      <p className="caption-2 tabular ssc-muted">
                        {item.variantLabel}, {formatINR(item.unitPrice)} / {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="ssc-qty-control">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQty(item.key, item.qty - (item.qtyStep || 1))
                      }
                      disabled={item.qty <= (item.minQty || 1)}
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon size={14} weight="bold" />
                    </button>
                    <input
                      type="number"
                      className="body-4"
                      min={item.minQty || 1}
                      step={item.qtyStep || 1}
                      value={item.qty}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) updateCartQty(item.key, v);
                      }}
                      aria-label={`Quantity for ${item.name}`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQty(item.key, item.qty + (item.qtyStep || 1))
                      }
                      aria-label="Increase quantity"
                    >
                      <PlusIcon size={14} weight="bold" />
                    </button>
                  </div>

                  <div className="ssc-cart-end">
                    <strong className="title-2 tabular">
                      {formatINR(item.unitPrice * item.qty)}
                    </strong>
                    <button
                      type="button"
                      className="ssc-icon-btn"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="ssc-panel ssc-sticky-panel">
              <h2 className="heading-6">Order summary</h2>
              <p className="caption-2 tabular ssc-muted ssc-panel-lead">
                Free local delivery on orders of {formatINR(40000)} or above.
              </p>

              <form onSubmit={handleCheckout} noValidate className="ssc-form">
                {profile.savedSites?.length > 0 && (
                  <div className="ssc-field">
                    <span className="caption-3 ssc-muted">Saved sites</span>
                    <div className="ssc-chip-row">
                      {profile.savedSites.map((site) => (
                        <button
                          key={site.id}
                          type="button"
                          className={`ssc-site-chip caption-4 ${
                            deliveryAddress === site.address ? 'is-active' : ''
                          }`}
                          onClick={() => {
                            setDeliveryAddress(site.address);
                            setAddressError('');
                          }}
                        >
                          {site.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="ssc-field">
                  <span className="caption-3 ssc-muted">Delivery site address</span>
                  <textarea
                    rows={3}
                    className="body-6"
                    value={deliveryAddress}
                    onChange={(e) => {
                      setDeliveryAddress(e.target.value);
                      if (addressError) setAddressError('');
                    }}
                    placeholder="Plot number, street, landmark, PIN code"
                  />
                  {addressError && (
                    <span className="caption-4 field-error" role="alert">
                      {addressError}
                    </span>
                  )}
                </label>

                <label className="ssc-field">
                  <span className="caption-3 ssc-muted">Payment preference</span>
                  <select
                    className="body-6"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Pay on Delivery">Pay on Delivery</option>
                    <option value="UPI or QR on unloading">UPI or QR on unloading</option>
                    <option value="Bank transfer via NEFT">Bank transfer via NEFT</option>
                  </select>
                </label>

                <label className="ssc-field">
                  <span className="caption-3 ssc-muted">Driver note (optional)</span>
                  <input
                    type="text"
                    className="body-6"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Call site supervisor before arrival"
                  />
                </label>

                <div className="ssc-summary-rows">
                  <div className="ssc-summary-item">
                    <span className="body-6 ssc-muted">Subtotal</span>
                    <span className="body-4 tabular">{formatINR(cartSubtotal)}</span>
                  </div>
                  <div className="ssc-summary-item">
                    <span className="body-6 ssc-muted">Transport and unloading</span>
                    <span className="body-4 tabular">
                      {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
                    </span>
                  </div>
                  <div className="ssc-summary-item ssc-summary-total">
                    <span className="body-1">Estimated total</span>
                    <strong className="heading-5 tabular">{formatINR(grandTotal)}</strong>
                  </div>
                </div>

                <p className="caption-5 ssc-muted">
                  Estimated total excludes applicable GST. Final tax invoice is issued at
                  dispatch.
                </p>

                <button type="submit" className="btn btn-primary button-md ssc-full-btn">
                  Place order
                </button>
              </form>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
