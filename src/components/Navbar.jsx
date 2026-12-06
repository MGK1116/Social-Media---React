import { NavLink, Link } from "react-router-dom";
import { Home, User, KeyRound, LogOut, Aperture } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const cls = ({ isActive }) => "nav-link" + (isActive ? " active" : "");
  return (
    <header className="navbar">
      <div className="container nav-in">
        <Link to="/" className="brand"><Aperture size={24} /> Route Posts</Link>
        <nav>
          <NavLink to="/" end className={cls}><Home size={18} /><span>Home</span></NavLink>
          <NavLink to="/profile" className={cls}><User size={18} /><span>Profile</span></NavLink>
          <NavLink to="/change-password" className={cls}><KeyRound size={18} /><span>Password</span></NavLink>
        </nav>
        <div className="nav-user">
          <Avatar user={user} size={34} />
          <button className="icon-btn" onClick={logout} title="Log out"><LogOut size={18} /></button>
        </div>
      </div>
    </header>
  );
}
