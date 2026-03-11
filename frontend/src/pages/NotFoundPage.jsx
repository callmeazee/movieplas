import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <section className="page">
    <div className="page-header compact">
      <h1>404</h1>
      <p>The page you requested does not exist.</p>
      <Link className="btn-primary" to="/">
        Go Home
      </Link>
    </div>
  </section>
);

export default NotFoundPage;
