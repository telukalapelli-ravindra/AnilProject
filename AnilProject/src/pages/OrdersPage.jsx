import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import './Pages.css';

const STEPS = ['Placed', 'Confirmed', 'Dispatched', 'Delivered'];

const getStepIndex = (status) => {
  if (status === 'Delivered') return 3;
  if (status === 'Dispatched') return 2;
  if (status === 'Confirmed') return 1;
  return 0;
};

const formatOrderDate = (iso) => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export const OrdersPage = () => {
  const { orders, reorder, navigate } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');

  const filters = ['All', 'Confirmed', 'Dispatched', 'Delivered'];

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <section className="ssc-page animate-view">
      <div className="container">
        <div className="ssc-page-head">
          <div>
            <p className="caption-3 ssc-accent-text">Dispatch tracking</p>
            <h1 className="heading-2">Orders</h1>
            <p className="body-6 ssc-muted">
              Track brick kiln, steel yard, and cement deliveries scheduled to your sites.
            </p>
          </div>

          <div className="ssc-seg-tabs" role="tablist" aria-label="Filter orders">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={statusFilter === f}
                className={`ssc-seg-tab button-sm ${statusFilter === f ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <div className="ssc-panel ssc-empty-panel">
            <h2 className="heading-5">No orders in {statusFilter}</h2>
            <p className="body-6 ssc-muted">
              Choose another status or browse materials from the yard catalog.
            </p>
            <button
              type="button"
              className="btn btn-primary button-sm"
              onClick={() => navigate('home')}
            >
              Browse materials
            </button>
          </div>
        ) : (
          <div className="ssc-stack-list">
            {visibleOrders.map((order) => {
              const activeStep = getStepIndex(order.status);
              return (
                <article key={order.id} className="ssc-panel">
                  <div className="ssc-order-head">
                    <div>
                      <div className="ssc-order-id-row">
                        <strong className="title-2 data-code">{order.id}</strong>
                        <span
                          className={`caption-3 ${
                            order.status === 'Dispatched' ? 'ssc-accent-text' : 'ssc-muted'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="caption-2 tabular ssc-muted">
                        Placed {formatOrderDate(order.placedAt)}, {order.paymentMethod}
                      </p>
                    </div>
                    <div className="ssc-order-total">
                      <span className="caption-4 ssc-muted">Order total</span>
                      <strong className="heading-5 tabular">{formatINR(order.total)}</strong>
                    </div>
                  </div>

                  <div className="ssc-step-grid" aria-label={`Status: ${order.status}`}>
                    {STEPS.map((step, idx) => (
                      <div
                        key={step}
                        className={`ssc-step caption-4 ${idx <= activeStep ? 'is-done' : ''} ${
                          idx === activeStep ? 'is-current' : ''
                        }`}
                      >
                        <div className="ssc-step-bar" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="ssc-order-items">
                    {order.items.map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="ssc-order-item">
                        <img src={item.image} alt={item.name} />
                        <div>
                          <h4 className="title-4">{item.name}</h4>
                          <p className="caption-2 tabular ssc-muted">
                            {item.variantLabel}, {item.qty.toLocaleString('en-IN')}{' '}
                            {item.unit}s × {formatINR(item.unitPrice)}
                          </p>
                        </div>
                        <strong className="body-4 tabular">
                          {formatINR(item.qty * item.unitPrice)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="ssc-order-foot">
                    <div className="ssc-order-meta">
                      <span className="caption-1">{order.deliveryAddress}</span>
                      <span className="caption-5 ssc-muted">
                        {order.estimatedDelivery}. {order.driverNote}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline button-sm"
                      onClick={() => reorder(order)}
                    >
                      Reorder
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
