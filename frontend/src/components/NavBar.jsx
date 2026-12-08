import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="truck" size={20} /></span>
          <span>Swift<em>Parcel</em></span>
        </Link>
        <div className="topbar-links">
          {customer && <NavLink to="/book" className="navlink"><Icon name="plus" size={17} />Book Parcel</NavLink>}
          {customer && <NavLink to="/my-parcels" className="navlink"><Icon name="package" size={17} />My Parcels</NavLink>}
          {role === 'agent' && <NavLink to="/agent" className="navlink"><Icon name="warehouse" size={17} />Agent Panel</NavLink>}
        </div>
        <span className="spacer" />
        {customer ? (
          <>
            <span className="userchip">
              <Icon name="user" size={15} />
              <span className="userchip-name">{customer.name}</span>
              <span className="rolebadge">{role || 'customer'}</span>
            </span>
            <a href="#" className="logout" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
              <Icon name="logout" size={16} />Logout
            </a>
          </>
        ) : (
          <Link to="/" className="navlink active-static">Login</Link>
        )}
      </div>
    </nav>
  );
}
