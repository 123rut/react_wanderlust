import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/listings">
       <i className="fa-solid fa-compass fs-2 text-dolor:danger"></i>

        
        </Link>
        <Link className="navbar-brand" to="/listings">
       <b>Livenza</b>
        
        </Link>


        <div className="collapse navbar-collapse">
          <ul className="navbar-nav ms-auto">

            {/* 🌍 PUBLIC */}
            <li className="nav-item">
              <Link className="nav-link" to="/listings">
                Explore
              </Link>
            </li>

            {/* 🔐 LOGGED-IN ONLY */}
            {isLoggedIn && (
              <li className="nav-item">
                <Link className="nav-link" to="/listings/new">
                  Add Listing
                </Link>
              </li>
            )}

            {/* AUTH BUTTONS */}
            {!isLoggedIn ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/signup">
                    Signup
                  </Link>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <button
                  className="btn btn-link nav-link"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
