import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import PageUnderConstruction from "./pages/pageunderconstruction";
import Bookingslots from "./pages/Bookingslots";
import Scores from "./pages/Scores";
import Shopping from "./pages/Shopping";
import LoginSignup from "./pages/LoginSignup";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<PageUnderConstruction />} />
        <Route path="/partnership-form" element={<PageUnderConstruction />} />
        <Route path="/shop" element={<Shopping />}/>
        <Route path="/login" element={<LoginSignup />} />



        <Route path="/book" element={<Bookingslots />} />



        partnership

      </Routes>

      <Footer />
    </>
  );
}

export default App;
