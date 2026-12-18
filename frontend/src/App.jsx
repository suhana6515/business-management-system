import "./App.css";
import {
  Routes,
  Route,
  BrowserRouter,
  useLocation,
  Navigate,
} from "react-router-dom";
import NavBar from "./components/NavBar";
import ProductPage from "./pages/ProductPage";
import ReadymadeStickerPage from "./pages/ReadymadeStickerPage";
import CustomStickerPage from "./pages/CustomStickerPage";
import AdminLoginPage from "./pages/AdminDashboard/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboard/AdminDashboardPage";
import AdminProductPage from "./pages/AdminDashboard/AdminProductPage";
import AdminOrderPage from "./pages/AdminDashboard/AdminOrderPage";
import Sales from "./pages/AdminDashboard/Sales";
import { useAuth } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import Inventory from "./pages/AdminDashboard/Inventory";

const AppContent = () => {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  const hideNavBarRoutes = [
    "/admin/login",
    "/admin/dashboard",
    "/admin/product",
    "/admin/order",
    "/admin/sales",
    "/admin/inventory",
  ];
  const showNavBar = !hideNavBarRoutes.includes(location.pathname);
  return (
    <>
      {showNavBar && <NavBar />}
      <Routes>
        <Route path="/" element={<ProductPage />} />
        <Route path="/readymade-stickers" element={<ReadymadeStickerPage />} />
        <Route path="/custom-stickers" element={<CustomStickerPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            isLoggedIn ? <AdminDashboardPage /> : <Navigate to="/admin/login" />
          }
        />
        <Route
          path="/admin/product"
          element={
            isLoggedIn ? <AdminProductPage /> : <Navigate to="/admin/login" />
          }
        />
        <Route
          path="/admin/order"
          element={
            isLoggedIn ? <AdminOrderPage /> : <Navigate to="/admin/login" />
          }
        />
        <Route
          path="/admin/sales"
          element={isLoggedIn ? <Sales /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/inventory"
          element={isLoggedIn ? <Inventory /> : <Navigate to="/admin/login" />}
        />
      </Routes>
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
