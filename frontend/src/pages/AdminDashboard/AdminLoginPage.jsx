import { useState } from "react";
import axios from "axios";
import { API_URL } from "../../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    try {
      const response = await axios.post(`${API_URL}/admin/login`, {
        email: form.email,
        password: form.password,
      });

      const token = response.data.token;

      if (!token) {
        setError("Login failed. No authentication token received.");
        return;
      }
      login(token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again.",
      );
    }
  };

  return (
    <>
      <div className="admin-login-container">
        <form className="login-form" noValidate onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="email">EMAIL ADDRESS</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter your email address"
            />

            <label htmlFor="password">PASSWORD</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="form-input"
              placeholder="Enter your password"
            />
            {error && <p className="pixel-field-error">{error}</p>}
          </div>
          <div className="form-actions">
            <button type="submit" className="form-submit button">
              SUBMIT
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

export default AdminLoginPage;
