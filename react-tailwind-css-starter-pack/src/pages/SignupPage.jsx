import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "materialize-css/dist/css/materialize.min.css"; // Import Materialize CSS

const Signup = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", vehicleNumber: "", collegeRegNo: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/signup", formData);
      console.log("Signup response:", res.data);
      alert("Signup successful! Please login.");
      navigate("/login");
    } catch (error) {
      console.error("Signup Error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Signup failed!");
    }
  };

  return (
    <div className="container" style={{ maxWidth: "450px", marginTop: "50px" }}>
      <div className="card-panel z-depth-4">
        <h5 className="center-align">Create Account</h5>
        <form onSubmit={handleSignup}>
          <div className="input-field">
            <input
              type="text"
              name="name"
              id="name"
              onChange={handleChange}
              required
            />
            <label htmlFor="name">Full Name</label>
          </div>
          <div className="input-field">
            <input
              type="email"
              name="email"
              id="email"
              onChange={handleChange}
              required
            />
            <label htmlFor="email">Email Address</label>
          </div>
          <div className="input-field">
            <input
              type="password"
              name="password"
              id="password"
              onChange={handleChange}
              required
            />
            <label htmlFor="password">Password</label>
          </div>
          <div className="input-field">
            <input
              type="text"
              name="vehicleNumber"
              id="vehicleNumber"
              onChange={handleChange}
              required
            />
            <label htmlFor="vehicleNumber">Vehicle Number</label>
          </div>
          <div className="input-field">
            <input
              type="text"
              name="collegeRegNo"
              id="collegeRegNo"
              onChange={handleChange}
              required
            />
            <label htmlFor="collegeRegNo">College Registration Number</label>
          </div>
          <button
            type="submit"
            className="btn-large waves-effect waves-light blue darken-2 w-full"
          >
            Sign Up
          </button>
        </form>
        <div className="center-align">
          <p className="mt-4">
            Already have an account?{" "}
            <button
              className="btn-flat blue-text text-darken-2"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
