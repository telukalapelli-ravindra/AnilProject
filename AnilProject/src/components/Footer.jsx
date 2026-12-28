import { useStore } from '../context/StoreContext';
import { BrandBrickMark, ReplayIcon } from './Icons';
import './Footer.css';

export const Footer = () => {
  const { navigate, replayIntro } = useStore();

  return (
    <footer className="ssc-footer">
      <div className="container ssc-footer-grid">
        <div className="ssc-footer-brand">
          <div className="ssc-footer-logo">
            <BrandBrickMark size={26} />
            <div>
              <div className="title-3">Shri Someshwara Constructions</div>
              <div className="caption-4 ssc-footer-muted">Bricks, steel, and cement yard</div>
            </div>
          </div>
          <p className="body-6 ssc-footer-muted ssc-footer-desc">
            Direct yard supply of kiln fired red clay bricks, fly ash bricks, AAC blocks,
            Fe 550D TMT bars, and fresh stock OPC and PPC cement.
          </p>
        </div>

        <div className="ssc-footer-col">
          <h4 className="caption-3 ssc-footer-muted">Catalog</h4>
          <button
            type="button"
            className="body-6"
            onClick={() => navigate('home', 'category-bricks')}
          >
            Bricks and blocks
          </button>
          <button
            type="button"
            className="body-6"
            onClick={() => navigate('home', 'category-steel')}
          >
            Steel rods and TMT bars
          </button>
          <button
            type="button"
            className="body-6"
            onClick={() => navigate('home', 'category-cement')}
          >
            Cement and binders
          </button>
        </div>

        <div className="ssc-footer-col">
          <h4 className="caption-3 ssc-footer-muted">Account</h4>
          <button type="button" className="body-6" onClick={() => navigate('orders')}>
            Orders
          </button>
          <button type="button" className="body-6" onClick={() => navigate('cart')}>
            Cart
          </button>
          <button type="button" className="body-6" onClick={() => navigate('profile')}>
            Profile and sites
          </button>
        </div>

        <div className="ssc-footer-col">
          <h4 className="caption-3 ssc-footer-muted">Yard contact</h4>
          <span className="body-6 tabular ssc-footer-muted">+91 98450 00123</span>
          <span className="body-6 ssc-footer-muted">sales@shrisomeshwara.in</span>
          <span className="body-6 ssc-footer-muted">Main Material Yard, Bengaluru</span>
          <span className="body-6 tabular ssc-footer-muted">Mon to Sun, 7:00 AM to 7:30 PM</span>
        </div>
      </div>

      <div className="container ssc-footer-bottom">
        <span className="caption-4 ssc-footer-muted">
          Shri Someshwara Constructions, 2026
        </span>
        <div className="ssc-footer-links">
          <button
            type="button"
            className="caption-4"
            onClick={() => navigate('privacy')}
          >
            Privacy policy
          </button>
          <button
            type="button"
            className="caption-4"
            onClick={() => navigate('terms')}
          >
            Terms of service
          </button>
          <button type="button" className="caption-4 ssc-footer-replay" onClick={replayIntro}>
            <ReplayIcon size={13} />
            <span>Replay intro</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
