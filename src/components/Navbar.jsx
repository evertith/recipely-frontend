import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Recipely
        </Link>
        <ul className="navbar-links">
          <li>
            <Link to="/">Recipes</Link>
          </li>
          {user ? (
            <>
              <li>
                <Link to="/pantry">Pantry</Link>
              </li>
              <li>
                <Link to="/session">Meal Session</Link>
              </li>
              <li>
                <Link to="/chat">AI Chef</Link>
              </li>
              <li>
                <button className="btn btn-sm btn-outline" onClick={logout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login">Login</Link>
              </li>
              <li>
                <Link to="/register">
                  <button className="btn btn-sm btn-primary">Sign Up</button>
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
