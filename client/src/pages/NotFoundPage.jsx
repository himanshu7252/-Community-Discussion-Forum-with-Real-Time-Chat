import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="empty-state page-not-found">
      <h1>Page not found</h1>
      <p>The requested route does not exist.</p>
      <Link to="/dashboard" className="btn-primary">
        Go to dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;
