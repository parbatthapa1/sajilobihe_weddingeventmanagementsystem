import { Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Venues from "./pages/Venues";
import VenueDetail from "./pages/VenueDetail";
import Catering from "./pages/Catering";
import Vendors from "./pages/Vendors";
import Services from "./pages/Services";
import Packages from "./pages/Packages";
import DressRental from "./pages/DressRental";
import SaaitCalendar from "./pages/SaaitCalendar";
import WeddingPlanner from "./pages/WeddingPlanner";
import PartnerJoin from "./pages/PartnerJoin";
import About from "./pages/About";
import Reviews from "./pages/Reviews";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Terms from "./pages/Terms";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/venues" element={<Venues />} />
        <Route path="/venues/:id" element={<VenueDetail />} />
        <Route path="/catering" element={<Catering />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/services" element={<Services />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/dress-rental" element={<DressRental />} />
        <Route path="/saait" element={<SaaitCalendar />} />
        <Route path="/plan" element={<WeddingPlanner />} />
        <Route path="/join" element={<PartnerJoin />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/about" element={<About />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/terms-and-conditions" element={<Terms />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
