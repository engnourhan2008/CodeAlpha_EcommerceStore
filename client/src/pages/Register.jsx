
import { useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/useAuth';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  };

  // Handle Registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError('');
    setSuccess('');

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await register(name, email, password);

      setSuccess('Account created successfully!');

      setTimeout(() => {
        navigate('/login', {
          replace: true,
        });
      }, 1200);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Registration failed. Please try again.'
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
          <div className="col-md-7 col-lg-5">

            <div className="card border-0 shadow-sm p-4 p-md-5">

              {/* Header */}
              <div className="text-center mb-4">
                <h1 className="fw-bold">
                  Create Account
                </h1>

                <p className="text-muted">
                  Join the LUXORA experience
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

              {/* Success Message */}
              {success && (
                <div
                  className="alert alert-success"
                  role="alert"
                >
                  {success}
                </div>
              )}

              {/* Registration Form */}
              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label
                    htmlFor="register-name"
                    className="form-label"
                  >
                    Full Name
                  </label>

                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="register-email"
                    className="form-label"
                  >
                    Email Address
                  </label>

                  <input
                    id="register-email"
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

                <div className="mb-3">
                  <label
                    htmlFor="register-password"
                    className="form-label"
                  >
                    Password
                  </label>

                  <input
                    id="register-password"
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Create a password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="register-confirm-password"
                    className="form-label"
                  >
                    Confirm Password
                  </label>

                  <input
                    id="register-confirm-password"
                    type="password"
                    name="confirmPassword"
                    className="form-control"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    minLength={6}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2"
                  disabled={loading || Boolean(success)}
                >
                  {loading ? 'Creating Account...' : 'Register'}
                </button>

              </form>

              {/* Login Link */}
              <p className="text-center mt-4 mb-0">
                Already have an account?{' '}

                <Link
                  to="/login"
                  className="text-dark fw-bold"
                >
                  Login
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

export default Register;
