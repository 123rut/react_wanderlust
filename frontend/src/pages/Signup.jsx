import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  // handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/users/signup", formData);

      if (res.data.user) {
        login({
          user: res.data.user,
        });
      }

      navigate("/listings");
    } catch (err) {
      setError(err.response?.data?.error || "Signup failed");
    }
  };

  return (
    <div className="row mt-3">
      <h1 className="col-6 offset-3">Signup on Wanderlust</h1>

      <div className="col-6 offset-3">
        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        <form
          onSubmit={handleSubmit}
          className="needs-validation"
          noValidate
        >
          {/* USERNAME */}
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter your name"
              className="form-control"
              value={formData.username}
              onChange={handleChange}
              minLength={3}
              maxLength={30}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              placeholder="At least 8 characters with a letter and a number"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              maxLength={72}
              pattern="^(?=.*[A-Za-z])(?=.*\d).{8,72}$"
              title="Password must be 8 to 72 characters and include at least one letter and one number"
              required
            />
            <div className="form-text">
              Use 8 to 72 characters with at least one letter and one number.
            </div>
          </div>

          <button className="btn btn-success">Signup</button>
        </form>
      </div>
    </div>
  );
};

export default Signup;
