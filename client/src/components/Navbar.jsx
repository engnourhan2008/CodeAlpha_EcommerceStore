
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Package,
} from 'lucide-react';

import { useCart } from '../context/useCart';
import { useAuth } from '../context/useAuth';

import './Navbar.css';

function Navbar() {
  const { cartCount } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleSearch = () => {
    navigate('/shop?focusSearch=true');
    closeMenu();
  };

  const handleAccountClick = () => {
    navigate(isAdmin ? '/admin' : '/my-orders');
    closeMenu();
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  return (
    <header className="navbar-wrapper">
      <nav className="luxora-navbar container">

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <Link to="/" className="brand-logo" onClick={closeMenu}>
          LUXORA<span>.</span>
        </Link>

        <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/shop" onClick={closeMenu}>Shop</Link>
          <Link to="/about" onClick={closeMenu}>About</Link>
          <Link to="/contact" onClick={closeMenu}>Contact</Link>

          {isAuthenticated && (
            <Link to="/my-orders" onClick={closeMenu}>
              My Orders
            </Link>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <Link
                to="/admin"
                onClick={closeMenu}
                className="admin-nav-link"
                title="Dashboard"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </Link>

              <Link
                to="/admin/products"
                onClick={closeMenu}
                className="admin-nav-link"
                title="Product Management"
              >
                <Package size={18} />
                PM
              </Link>
            </>
          )}
        </div>

        <div className="nav-actions">

          <button
            type="button"
            aria-label="Search"
            onClick={handleSearch}
          >
            <Search />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="wishlist-nav-button"
          >
            <Heart />
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="cart-button"
          >
            <ShoppingBag />
            <span className="cart-count">{cartCount}</span>
          </Link>

          {isAuthenticated ? (
            <>
              <button
                type="button"
                className="nav-user-name"
                onClick={handleAccountClick}
                title={isAdmin ? 'Admin Dashboard' : 'My Orders'}
                aria-label="Open account page"
              >
                <User size={22} />
                <span className="nav-user-text">{user?.name}</span>
              </button>

              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
              >
                <LogOut />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-auth-link">Login</Link>
              <Link to="/register" className="nav-auth-link">Register</Link>
            </>
          )}

        </div>
      </nav>
    </header>
  );
}

export default Navbar;
