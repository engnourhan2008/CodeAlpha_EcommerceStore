
import { useState } from 'react';

import {
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../context/useAuth';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  // Handle Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await login(email, password);

      const redirectPath =
        location.state?.from?.pathname || '/';

      navigate(redirectPath, {
        replace: true,
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Login failed. Please check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">

            <div className="card border-0 shadow-sm p-4 p-md-5">

              {/* Header */}
              <div className="text-center mb-4">
                <h1 className="fw-bold">
                  Welcome Back
                </h1>

                <p className="text-muted">
                  Sign in to your LUXORA account
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  className="alert alert-danger"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label
                    htmlFor="login-email"
                    className="form-label"
                  >
                    Email Address
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="login-password"
                    className="form-label"
                  >
                    Password
                  </label>

                  <input
                    id="login-password"
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2"
                  disabled={loading}
                >
                  {loading ? 'Signing In...' : 'Login'}
                </button>

              </form>

              {/* Register Link */}
              <p className="text-center mt-4 mb-0">
                Don't have an account?{' '}

                <Link
                  to="/register"
                  className="text-dark fw-bold"
                >
                  Create Account
                </Link>
              </p>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Login;
