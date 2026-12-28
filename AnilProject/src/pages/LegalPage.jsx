import { LEGAL_CONTENT } from '../data/siteContent';
import { useStore } from '../context/StoreContext';
import './Pages.css';

export const LegalPage = ({ docKey }) => {
  const { navigate } = useStore();
  const doc = LEGAL_CONTENT[docKey] || LEGAL_CONTENT.privacy;

  return (
    <section className="ssc-page animate-view">
      <div className="container ssc-page-narrow">
        <div className="ssc-page-head">
          <div>
            <p className="caption-3 ssc-accent-text">Information</p>
            <h1 className="heading-2">{doc.title}</h1>
            <p className="caption-2 ssc-muted">{doc.updated}</p>
          </div>
          <button
            type="button"
            className="btn btn-outline button-sm"
            onClick={() => navigate('home')}
          >
            Back to home
          </button>
        </div>

        <div className="ssc-stack-list">
          {doc.sections.map((s) => (
            <article key={s.heading} className="ssc-panel">
              <h2 className="title-1 ssc-legal-head">{s.heading}</h2>
              <p className="body-3 ssc-muted">{s.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
