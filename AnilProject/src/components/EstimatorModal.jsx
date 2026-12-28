import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import { CloseIcon } from './Icons';
import '../pages/Pages.css';

export const EstimatorModal = () => {
  const { estimatorOpen, setEstimatorOpen, products, addBundleToCart, navigate } = useStore();
  const [areaSqFt, setAreaSqFt] = useState(1200);
  const [floors, setFloors] = useState(1);

  useEffect(() => {
    if (!estimatorOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setEstimatorOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [estimatorOpen, setEstimatorOpen]);

  const estimate = useMemo(() => {
    const builtUp = Math.max(100, Number(areaSqFt) || 1000) * Math.max(1, Number(floors) || 1);
    const bricksQty = Math.ceil((builtUp * 8) / 500) * 500;
    const steelKg = Math.round(builtUp * 3.8);
    const steelRods12mm = Math.max(10, Math.ceil(steelKg / 10.65 / 5) * 5);
    const cementBags = Math.max(20, Math.ceil((builtUp * 0.4) / 5) * 5);

    const brickProduct = products.find((p) => p.id === 'ssc-brk-001');
    const steelProduct = products.find((p) => p.id === 'ssc-stl-001');
    const cementProduct = products.find((p) => p.id === 'ssc-cmt-001');

    const bricksCost = bricksQty * (brickProduct?.variants[1]?.price || 8.75);
    const steelCost = steelRods12mm * (steelProduct?.variants[2]?.price || 715);
    const cementCost = cementBags * (cementProduct?.variants[2]?.price || 405);

    return {
      builtUp,
      bricksQty,
      steelKg,
      steelRods12mm,
      cementBags,
      bricksCost,
      steelCost,
      cementCost,
      total: bricksCost + steelCost + cementCost,
      brickProduct,
      steelProduct,
      cementProduct,
    };
  }, [areaSqFt, floors, products]);

  if (!estimatorOpen) return null;

  const handleAddBundle = () => {
    addBundleToCart(
      [
        {
          product: estimate.brickProduct,
          variant: estimate.brickProduct?.variants[1],
          qty: estimate.bricksQty,
        },
        {
          product: estimate.steelProduct,
          variant: estimate.steelProduct?.variants[2],
          qty: estimate.steelRods12mm,
        },
        {
          product: estimate.cementProduct,
          variant: estimate.cementProduct?.variants[2],
          qty: estimate.cementBags,
        },
      ],
      `Added bundle for ${estimate.builtUp.toLocaleString('en-IN')} sq.ft to cart`
    );
    setEstimatorOpen(false);
    navigate('cart');
  };

  return (
    <div
      className="ssc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quantity estimator"
      onClick={() => setEstimatorOpen(false)}
    >
      <div className="ssc-modal ssc-modal-lg" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ssc-icon-btn ssc-modal-close"
          onClick={() => setEstimatorOpen(false)}
          aria-label="Close"
        >
          <CloseIcon size={17} />
        </button>

        <div className="ssc-modal-head">
          <p className="caption-3 ssc-accent-text">Rough BOQ tool</p>
          <h2 className="heading-5">Quantity estimator</h2>
          <p className="caption-2 ssc-muted">
            Approximate quantities for residential RCC framing at current yard lot rates.
            Confirm final figures with your site engineer.
          </p>
        </div>

        <div className="ssc-form-grid">
          <label className="ssc-field">
            <span className="caption-3 ssc-muted">Slab area per floor (sq.ft)</span>
            <input
              type="number"
              className="body-6 tabular"
              min={200}
              max={15000}
              step={100}
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
            />
          </label>
          <label className="ssc-field">
            <span className="caption-3 ssc-muted">Floors</span>
            <select
              className="body-6"
              value={floors}
              onChange={(e) => setFloors(Number(e.target.value))}
            >
              <option value={1}>Ground (1 floor)</option>
              <option value={2}>Ground plus 1 (2 floors)</option>
              <option value={3}>Ground plus 2 (3 floors)</option>
              <option value={4}>Ground plus 3 (4 floors)</option>
            </select>
          </label>
        </div>

        <div className="ssc-summary-rows ssc-est-rows">
          <div className="ssc-summary-item">
            <div>
              <div className="body-4">First class red clay bricks</div>
              <div className="caption-4 tabular ssc-muted">
                {estimate.bricksQty.toLocaleString('en-IN')} bricks
              </div>
            </div>
            <strong className="body-4 tabular">{formatINR(estimate.bricksCost)}</strong>
          </div>
          <div className="ssc-summary-item">
            <div>
              <div className="body-4">Fe 550D TMT rods (12 mm equiv.)</div>
              <div className="caption-4 tabular ssc-muted">
                {estimate.steelKg.toLocaleString('en-IN')} kg (~{estimate.steelRods12mm} rods)
              </div>
            </div>
            <strong className="body-4 tabular">{formatINR(estimate.steelCost)}</strong>
          </div>
          <div className="ssc-summary-item">
            <div>
              <div className="body-4">OPC 53 grade cement (50 kg)</div>
              <div className="caption-4 tabular ssc-muted">
                {estimate.cementBags.toLocaleString('en-IN')} bags
              </div>
            </div>
            <strong className="body-4 tabular">{formatINR(estimate.cementCost)}</strong>
          </div>
          <div className="ssc-summary-item ssc-summary-total">
            <span className="body-1 tabular">
              Estimated total ({estimate.builtUp.toLocaleString('en-IN')} sq.ft)
            </span>
            <strong className="heading-5 tabular ssc-accent-text">
              {formatINR(estimate.total)}
            </strong>
          </div>
        </div>

        <div className="ssc-est-actions">
          <button
            type="button"
            className="btn btn-outline button-sm"
            onClick={() => setEstimatorOpen(false)}
          >
            Close
          </button>
          <button type="button" className="btn btn-primary button-sm" onClick={handleAddBundle}>
            Add bundle to cart
          </button>
        </div>
      </div>
    </div>
  );
};
