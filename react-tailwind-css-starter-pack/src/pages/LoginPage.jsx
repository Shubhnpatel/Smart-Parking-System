import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "materialize-css/dist/css/materialize.min.css"; // Import Materialize CSS

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/signin", { email, password });
      console.log("Login response:", res.data);
      login(res.data.user, res.data.token);
      alert("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Login Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <div className="container" style={{ maxWidth: "450px", marginTop: "50px" }}>
      <div className="card-panel z-depth-4">
        <h5 className="center-align">Login</h5>
        <form onSubmit={handleLogin}>
          <div className="input-field">
            <input
              type="email"
              name="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label htmlFor="email">Email Address</label>
          </div>
          <div className="input-field">
            <input
              type="password"
              name="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <label htmlFor="password">Password</label>
          </div>
          <button
            type="submit"
            className="btn-large waves-effect waves-light blue darken-2 w-full"
          >
            Login
          </button>
        </form>
        <div className="center-align">
          <p className="mt-4">
            Don't have an account?{" "}
            <button
              className="btn-flat blue-text text-darken-2"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
