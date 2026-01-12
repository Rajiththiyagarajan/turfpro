import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginSignup() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      if (email === "user@example.com" && password === "123456") {
        localStorage.setItem("user", JSON.stringify({ email }));
        navigate("/");
      } else {
        alert("Invalid credentials!");
      }
    } else {
      localStorage.setItem("user", JSON.stringify({ email }));
      navigate("/");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://wallpapers.com/images/hd/cricket-ground-background-a2rr2mi4xx5wedcl.jpg')",
      }}
    >
      {/* Glassmorphism card */}
      <div className="bg-white/30 backdrop-blur-md shadow-xl rounded-2xl w-96 p-8 border border-white/20">
        <h2 className="text-3xl font-bold text-center text-white mb-6 drop-shadow-md">
          {isLogin ? "Login" : "Sign Up"}
        </h2>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-lg border border-white/40 bg-white/60 placeholder-gray-700 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-lg border border-white/40 bg-white/60 placeholder-gray-700 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            className={`py-3 rounded-lg font-semibold text-white transition-all duration-300 ${
              isLogin
                ? "bg-blue-600 hover:bg-blue-700 shadow-lg"
                : "bg-green-600 hover:bg-green-700 shadow-lg"
            }`}
          >
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>
        <p className="text-center mt-4 text-white/90">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <span
            className="text-yellow-300 cursor-pointer font-semibold"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default LoginSignup;
