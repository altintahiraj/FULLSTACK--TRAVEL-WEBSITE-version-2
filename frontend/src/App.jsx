import './styles/app.css';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './Pages/Home/Home';
import Destinations from './Pages/Destinations/Destinations';
import Holidays from './Pages/Holidays/Holidays';
import CityBreaks from './Pages/CityBreaks/CityBreaks';
import Account from './Pages/Auth/Account';
import Contact from './Pages/Contact/Contact';
import SearchResults from './Pages/Search/SearchResults';
import HolidayDetail from './Pages/Details/HolidayDetail';
import DestinationDetail from './Pages/Details/DestinationDetail';
import DestinationPage from './Pages/Details/DestinationPage';
import CityBreakDetail from './Pages/Details/CityBreakDetail';
import NotFound from './Pages/NotFound';
import NavigationBar from './Components/NavigationBar/NavigationBar';
import ScrollToTop from './Components/ScrollToTop/ScrollToTop.jsx';
import Footer from './Components/Footer/Footer';
import SummerDeals from './Pages/Deals/SummerDeals';
import FavouriteResults from './Pages/Favourites/FavouriteResults';
import WishlistPage from './Pages/Wishlist/WishlistPage';
import ProtectedRoute from './Components/Auth/ProtectedRoute';
import UserDashboard from './Pages/Dashboard/UserDashboard.jsx';
import AdminLayout from './Pages/Admin/AdminLayout.jsx';
import AdminDashboard from './Pages/Admin/pages/Dashboard.jsx';
import AdminBookings from './Pages/Admin/pages/Bookings.jsx';
import AdminDestinations from './Pages/Admin/pages/Destinations.jsx';
import AdminMessages from './Pages/Admin/pages/Messages.jsx';
import AdminUsers from './Pages/Admin/pages/Users.jsx';
import AdminSettings from './Pages/Admin/pages/Settings.jsx';
import { isHeroPagePath } from './config/appConfig.js';
import AiPlanner from './Pages/AiPlanner/AiPlanner';
import DestinationMap from './Pages/DestinationMap/DestinationMap';
import BudgetSim from './Pages/BudgetSim/BudgetSim';
import MoodBoard from './Pages/MoodBoard/MoodBoard';
import ChatWidget from './Components/ChatWidget/ChatWidget.jsx';

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isDashboard = location.pathname === '/dashboard';
  const isHeroPage = isHeroPagePath(location.pathname);

  return (
    <div className="App">
      <ScrollToTop />
      {!isAdminRoute && <NavigationBar />}
      {!isAdminRoute && !isDashboard && !isHeroPage && (
        <div className="app-navbar-spacer" />
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/city-breaks" element={<CityBreaks />} />
        <Route path="/city-breaks/:city/:id" element={<CityBreakDetail />} />
        <Route path="/holidays" element={<Holidays />} />
        <Route path="/holidays/:type/:id" element={<HolidayDetail />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/ai-planner" element={<AiPlanner />} />
        <Route path="/map" element={<DestinationMap />} />
        <Route path="/budget" element={<BudgetSim />} />
        <Route path="/mood" element={<MoodBoard />} />
        <Route path="/destinations/view/:id" element={<DestinationPage />} />
        <Route path="/destinations/:continent/:id" element={<DestinationDetail />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/account" element={<Account />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['user', 'admin']}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="destinations" element={<AdminDestinations />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="/contact" element={<Contact />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/deals/summer" element={<SummerDeals />} />
        <Route path="/favourites/:slug" element={<FavouriteResults />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAdminRoute && !isDashboard && <Footer />}
      <ChatWidget />
    </div>
  );
}

export default App;
