import { NavLink, useNavigate } from 'react-router-dom';
import { Truck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav>
      <strong><Truck size={22} /> SwiftParcel</strong>
      {!token && <NavLink to="/">Login</NavLink>}
      {token && role === 'customer' && <><NavLink to="/book">Book parcel</NavLink><NavLink to="/my-parcels">My parcels</NavLink></>}
      {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
      {token && <button className="ghost" onClick={() => { logout(); navigate('/'); }}><LogOut size={16} /> Logout</button>}
    </nav>
  );
}
