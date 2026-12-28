import { useStore } from '../context/StoreContext';
import './Pages.css';

export const NotFoundPage = () => {
  const { navigate } = useStore();

  return (
    <section className="ssc-page animate-view">
      <div className="container ssc-page-narrow">
        <div className="ssc-panel ssc-empty-panel">
          <p className="caption-3 data-code ssc-accent-text">404</p>
          <h1 className="heading-3">Page not found</h1>
          <p className="body-6 ssc-muted">
            The requested address does not exist on Shri Someshwara Constructions. Return to
            the yard catalog to browse available materials.
          </p>
          <button
            type="button"
            className="btn btn-primary button-sm"
            onClick={() => navigate('home')}
          >
            Back to home
          </button>
        </div>
      </div>
    </section>
  );
};
