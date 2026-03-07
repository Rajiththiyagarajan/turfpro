import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import RequireAuth from "./components/RequireAuth";
import AuthStatusGuard from "./components/AuthStatusGuard";

import Home from "./pages/Home";
import About from "./pages/About";
import PageUnderConstruction from "./pages/Pageunderconstruction";
import LoginSignup from "./pages/LoginSignup";
import Contact from "./pages/Contact";
import Slots from "./pages/Slots";
import Profile from "./pages/Profile";
import BookingPreview from "./pages/BookingPreview";
import Payment from "./pages/Payment";
import BookingSuccess from "./pages/BookingSuccess";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOwnerRequests from "./pages/AdminOwnerRequests";
import AdminOwnerDetail from "./pages/AdminOwnerDetail";
import AdminOwnerBookedSlots from "./pages/AdminOwnerBookedSlots";
import AdminUsers from "./pages/AdminUsers";
import AdminUserDetail from "./pages/AdminUserDetail";
import AdminTurfs from "./pages/AdminTurfs";
import AdminTurfDetail from "./pages/AdminTurfDetail";
import AdminTurfInfo from "./pages/AdminTurfInfo";
import AdminTurfBookings from "./pages/AdminTurfBookings";
import AdminTurfSlots from "./pages/AdminTurfSlots";
import AdminBookings from "./pages/AdminBookings";
import AdminBookingDetail from "./pages/AdminBookingDetail";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerTurfs from "./pages/OwnerTurfs";
import OwnerTurfDetail from "./pages/OwnerTurfDetail";
import OwnerTurfInfo from "./pages/OwnerTurfInfo";
import OwnerTurfGrounds from "./pages/OwnerTurfGrounds";
import OwnerBookingSlots from "./pages/OwnerBookingSlots";
import OwnerBookings from "./pages/OwnerBookings";
import AddTurf from "./pages/AddTurf";
import OwnerLogin from "./pages/OwnerLogin";
import OwnerRegister from "./pages/OwnerRegister";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <Navbar />
      <LoginSignup />
      <AuthStatusGuard />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/owner-login" element={<OwnerLogin />} />
        <Route path="/owner-register" element={<OwnerRegister />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/partnership-form" element={<PageUnderConstruction />} />

        <Route path="/slot" element={<Slots />} />

        <Route
          path="/admin/dashboard"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/owners"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminOwnerRequests />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminUsers />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users/:userId"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminUserDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/turfs"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminTurfs />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/turfs/:turfId"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminTurfDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/turfs/:turfId/info"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminTurfInfo />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/turfs/:turfId/bookings"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminTurfBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/turfs/:turfId/slots"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminTurfSlots />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/bookings/:bookingId"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminBookingDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/owners/:ownerId"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminOwnerDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/owners/:ownerId/booked-slots"
          element={
            <RequireAuth allowedRoles={["admin"]}>
              <AdminOwnerBookedSlots />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/dashboard"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/turfs"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerTurfs />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/turfs/:turfId"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerTurfDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/turfs/:turfId/detail"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerTurfInfo />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/turfs/:turfId/grounds"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerTurfGrounds />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/bookings"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/bookings/pending"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerBookings />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/bookings/slots/:turfId"
          element={
            <RequireAuth allowedRoles={["owner"]} requireApprovedOwner>
              <OwnerBookingSlots />
            </RequireAuth>
          }
        />
        <Route
          path="/owner/add-turf"
          element={
            <RequireAuth allowedRoles={["owner", "admin"]} requireApprovedOwner>
              <AddTurf />
            </RequireAuth>
          }
        />

        <Route
          path="/booking/preview"
          element={
            <RequireAuth>
              <BookingPreview />
            </RequireAuth>
          }
        />
        <Route
          path="/payment/:bookingId"
          element={
            <RequireAuth>
              <Payment />
            </RequireAuth>
          }
        />
        <Route
          path="/booking/:bookingId/success"
          element={
            <RequireAuth>
              <BookingSuccess />
            </RequireAuth>
          }
        />

        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
