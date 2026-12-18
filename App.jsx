import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RequireAuth from './components/RequireAuth';
import Home from './pages/Home';
import ExploreTemples from './pages/ExploreTemples';
import TempleDetails from './pages/TempleDetails';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import DigitalTicket from './pages/DigitalTicket';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Payment from './pages/Payment';
import PaymentResult from './pages/PaymentResult';
import DashLayout from './components/dashboard/DashLayout';
import Overview from './pages/dash/Overview';
import Temples from './pages/dash/Temples';
import TempleForm from './pages/dash/TempleForm';
import Darshan from './pages/dash/Darshan';
import Bookings from './pages/dash/Bookings';
import Users from './pages/dash/Users';
import Payments from './pages/dash/Payments';
import Reports from './pages/dash/Reports';
import Settings from './pages/dash/Settings';
import Profile from './pages/dash/Profile';

const guard = (el, role) => <RequireAuth role={role}>{el}</RequireAuth>;
const notFound = (to, label) => <div className="container empty"><h2>Page not found</h2><Link className="btn btn-primary" to={to}>{label}</Link></div>;

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  const isDash = /^\/(organizer|admin)(\/|$)/.test(pathname); // dashboards use their own layout
  return (
    <>
      {!isDash && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/temples" element={<ExploreTemples />} />
          <Route path="/temples/:id" element={<TempleDetails />} />
          <Route path="/book" element={guard(<Booking />)} />
          <Route path="/bookings" element={guard(<MyBookings />)} />
          <Route path="/payment/:id" element={guard(<Payment />)} />
          <Route path="/payment/success/:id" element={guard(<PaymentResult kind="success" />)} />
          <Route path="/payment/failed/:id" element={guard(<PaymentResult kind="failed" />)} />
          <Route path="/ticket/:id" element={guard(<DigitalTicket />)} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={guard(<div className="container section dx-content"><Profile /></div>, 'any')} />
          <Route path="/organizer" element={guard(<DashLayout role="organizer" />, 'organizer')}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Overview role="organizer" />} />
            <Route path="my-temples" element={<Temples role="organizer" />} />
            <Route path="add-temple" element={<TempleForm role="organizer" />} />
            <Route path="temples/:id/edit" element={<TempleForm role="organizer" />} />
            <Route path="manage-darshan" element={<Darshan />} />
            <Route path="manage-bookings" element={<Bookings mode="manage" />} />
            <Route path="booking-history" element={<Bookings mode="history" />} />
            <Route path="reports" element={<Reports role="organizer" />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={notFound('/organizer/dashboard', 'Back to Overview')} />
          </Route>
          <Route path="/admin" element={guard(<DashLayout role="admin" />, 'admin')}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Overview role="admin" />} />
            <Route path="devotees" element={<Users key="d" role="devotee" />} />
            <Route path="organizers" element={<Users key="o" role="organizer" />} />
            <Route path="temples" element={<Temples role="admin" />} />
            <Route path="temples/:id/edit" element={<TempleForm role="admin" />} />
            <Route path="bookings" element={<Bookings mode="all" />} />
            <Route path="payments" element={<Payments />} />
            <Route path="reports" element={<Reports role="admin" />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={notFound('/admin/dashboard', 'Back to Overview')} />
          </Route>
          <Route path="*" element={notFound('/', 'Back to home')} />
        </Routes>
      </main>
      {!isDash && <Footer />}
    </>
  );
}
