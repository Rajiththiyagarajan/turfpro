import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader from "./components/Loader";

import Home from "./pages/Home";
import About from "./pages/About";
import PageUnderConstruction from "./pages/Pageunderconstruction";
import LoginSignup from "./pages/LoginSignup";
import Shopping from "./pages/Shopping";
import Cart from "./pages/Cart";
import Sportsvideos from "./pages/Sportsvideos";
import BookingSlot from "./pages/BookingSlot";
import Contact from "./pages/Contact";
import Slots from "./pages/Slots";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/partnership-form" element={<PageUnderConstruction />} />
        <Route path="/shop" element={<Shopping />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<LoginSignup />} />
        {/* <Route path="/videos" element={<Sportsvideos />} /> */}
                <Route path="/slot" element={<Slots />} />

        

                <Route path="/book" element={<BookingSlot/>} />


      </Routes>
      <Footer />
    </>
  );
}

export default App;
