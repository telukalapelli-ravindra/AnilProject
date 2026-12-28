import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import { CheckIcon, MinusIcon, PlusIcon } from './Icons';

export const ProductSlideCard = ({ product }) => {
  const { addToCart, navigate } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ''
  );
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const [qty, setQty] = useState(selectedVariant?.minQty || product.minOrderQty || 1);
  const [justAdded, setJustAdded] = useState(false);

  const handleVariantChange = (variant) => {
    setSelectedVariantId(variant.id);
    if (qty < (variant.minQty || 1)) {
      setQty(variant.minQty || 1);
    }
  };

  const step = product.qtyStep || 1;
  const minQty = selectedVariant?.minQty || product.minOrderQty || 1;

  const decreaseQty = () => setQty((q) => Math.max(minQty, q - step));
  const increaseQty = () => setQty((q) => q + step);

  const handleQtyInput = (e) => {
    const parsed = parseInt(e.target.value, 10);
    if (Number.isNaN(parsed)) {
      setQty(minQty);
      return;
    }
    setQty(Math.max(minQty, parsed));
  };

  const handleAdd = () => {
    addToCart(product, selectedVariant, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleOrderNow = () => {
    addToCart(product, selectedVariant, qty, { silent: true });
    navigate('cart');
  };

  const lineTotal = selectedVariant.price * qty;
  const savingsPct =
    product.mrp > selectedVariant.price
      ? Math.round(((product.mrp - selectedVariant.price) / product.mrp) * 100)
      : 0;

  return (
    <article className="ssc-slide-card">
      <div className="ssc-slide-grid">
        {/* LEFT: Product Details */}
        <div className="ssc-slide-details">
          <div className="ssc-slide-eyebrow caption-3">
            <span className="data-code">{product.sku}</span>
            <span className={product.lowStock ? 'ssc-stock-low' : 'ssc-stock-ok'}>
              {product.stockStatus}
            </span>
          </div>

          <h3 className="heading-4 ssc-slide-title">{product.name}</h3>
          <p className="title-4 ssc-accent-text ssc-slide-sub">{product.subtitle}</p>
          <p className="body-6 ssc-muted ssc-slide-desc">{product.description}</p>
          <p className="caption-2 ssc-muted ssc-slide-bestfor">
            <span className="body-4 ssc-ink">Best for:</span> {product.bestFor}
          </p>

          <div className="ssc-slide-price">
            <span className="heading-4 tabular">{formatINR(selectedVariant.price)}</span>
            <span className="body-6 ssc-muted">/ {product.unit}</span>
            {savingsPct > 0 && (
              <span className="caption-4 tabular ssc-saving">
                {savingsPct}% below MRP {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <div className="ssc-variants">
            <span className="caption-4 ssc-muted ssc-label">Size or order lot</span>
            <div
              className="ssc-variant-list"
              role="radiogroup"
              aria-label={`Options for ${product.name}`}
            >
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`ssc-variant-btn caption-1 ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => handleVariantChange(variant)}
                  >
                    <span>{variant.label}</span>
                    <span className="caption-4 tabular ssc-variant-price">
                      {formatINR(variant.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact 2-column spec grid */}
          <dl className="ssc-spec-grid">
            {product.specs.slice(0, 6).map((spec) => (
              <div key={spec.label} className="ssc-spec-cell">
                <dt className="caption-5 ssc-muted">{spec.label}</dt>
                <dd className="caption-4 tabular">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="ssc-buy-row">
            <div>
              <span className="caption-5 ssc-muted ssc-label">Qty ({product.unitShort}s)</span>
              <div className="ssc-qty-control">
                <button
                  type="button"
                  onClick={decreaseQty}
                  aria-label="Decrease quantity"
                  disabled={qty <= minQty}
                >
                  <MinusIcon size={14} weight="bold" />
                </button>
                <input
                  type="number"
                  className="body-4"
                  min={minQty}
                  step={step}
                  value={qty}
                  onChange={handleQtyInput}
                  aria-label={`Quantity for ${product.name}`}
                />
                <button
                  type="button"
                  onClick={increaseQty}
                  aria-label="Increase quantity"
                >
                  <PlusIcon size={14} weight="bold" />
                </button>
              </div>
            </div>

            <div className="ssc-buy-total">
              <span className="caption-5 ssc-muted ssc-label">Estimated total</span>
              <strong className="title-2 tabular">{formatINR(lineTotal)}</strong>
            </div>

            <div className="ssc-buy-actions">
              <button
                type="button"
                className="btn btn-primary button-sm"
                onClick={handleAdd}
              >
                {justAdded ? (
                  <>
                    <CheckIcon size={15} weight="bold" />
                    <span>Added</span>
                  </>
                ) : (
                  <span>Add to cart</span>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline button-sm"
                onClick={handleOrderNow}
              >
                Order now
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Product Image */}
        <figure className="ssc-slide-media">
          <div className="ssc-slide-frame">
            <img
              src={product.image}
              alt={product.imageAlt}
              className="ssc-slide-img"
            />
          </div>
          <figcaption className="ssc-slide-caption caption-4 ssc-muted">
            <span>{product.specCaption}</span>
            <span>{product.dispatch}</span>
          </figcaption>
        </figure>
      </div>
    </article>
  );
};
