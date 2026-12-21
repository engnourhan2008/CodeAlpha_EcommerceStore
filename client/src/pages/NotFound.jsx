
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function NotFound() {
  return (
    <>
      <Navbar />

      <main className="container text-center py-5">
        <h1 className="display-1 fw-bold">404</h1>
        <h2>Page Not Found</h2>
        <p className="text-muted">
          Sorry, the page you are looking for does not exist.
        </p>

        <Link to="/" className="btn btn-dark mt-3">
          Back to Home
        </Link>
      </main>

      <Footer />
    </>
  );
}

export default NotFound;
