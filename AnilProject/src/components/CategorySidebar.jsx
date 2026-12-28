import { useMemo } from 'react';
import './CategorySidebar.css';

const ITEM_HEIGHT = 40;

export const CategorySidebar = ({
  items,
  activeSection,
  onSelect,
  onOpenEstimator,
}) => {
  const activeIndex = useMemo(() => {
    const idx = items.findIndex((i) => i.index === activeSection);
    return idx >= 0 ? idx : 0;
  }, [items, activeSection]);

  const progress = items.length > 1 ? activeIndex / (items.length - 1) : 1;

  return (
    <aside className="ssc-cat-sidebar" aria-label="Category navigation">
      <div className="ssc-sidebar-card">
        <div className="ssc-sidebar-head">
          <span className="caption-3">Sections</span>
          <span className="caption-4 data-code ssc-sidebar-pct">
            {activeIndex + 1}/{items.length}
          </span>
        </div>

        <nav className="ssc-sidebar-nav">
          <span className="ssc-sidebar-track" aria-hidden="true">
            <span
              className="ssc-sidebar-progress"
              style={{ transform: `scaleY(${Math.max(0.08, progress).toFixed(4)})` }}
            />
          </span>

          <span
            className="ssc-sidebar-indicator"
            aria-hidden="true"
            style={{
              transform: `translate3d(0, ${activeIndex * ITEM_HEIGHT}px, 0)`,
            }}
          />

          {items.map((item) => {
            const isActive = item.index === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                className={`ssc-sidebar-item title-4 ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onSelect(item.index)}
              >
                <span className="ssc-sidebar-label">{item.label}</span>
                {typeof item.count === 'number' && (
                  <span className="caption-4 data-code ssc-sidebar-count">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="btn btn-outline button-sm ssc-sidebar-util"
          onClick={onOpenEstimator}
        >
          Quantity estimator
        </button>

        <p className="caption-5 ssc-sidebar-hint">Scroll up or down to switch category</p>
      </div>

      {/* Tablet / mobile compact horizontal pill switcher */}
      <div className="ssc-sidebar-mobile" role="tablist" aria-label="Switch category">
        {items.map((item) => {
          const isActive = item.index === activeSection;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`ssc-mobile-cat title-4 ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelect(item.index)}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="caption-4 data-code">{item.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
