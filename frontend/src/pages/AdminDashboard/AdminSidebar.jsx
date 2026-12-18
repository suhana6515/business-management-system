import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LogoutIcon from "@mui/icons-material/Logout";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import InventoryIcon from "@mui/icons-material/Inventory";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function TemporaryDrawer() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarIcon = [
    {
      text: "Dashboard",
      icon: <SpaceDashboardIcon />,
      path: "/admin/dashboard",
    },
    { text: "Product", icon: <AddShoppingCartIcon />, path: "/admin/product" },
    {
      text: "Inventory",
      icon: <InventoryIcon />,
      path: "/admin/inventory",
    },
    {
      text: "Orders",
      icon: <ShoppingCartCheckoutIcon />,
      path: "/admin/order",
    },
    { text: "Sales", icon: <TrendingUpIcon />, path: "/admin/sales" },

    { text: "Logout", icon: <LogoutIcon />, action: handleLogout },
  ];

  function handleLogout() {
    logout();
    navigate("/admin/login", { replace: true });
  }

  const DrawerList = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "20px 12px",
        boxSizing: "border-box",
      }}
      role="presentation"
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 3,
          padding: "5px 10px",
        }}
      ></Box>
      <List
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
        }}
      >
        {sidebarIcon.map((item) => (
          <ListItem
            key={item.text}
            disablePadding
            sx={{ mt: item.text === "Logout" ? "auto" : 0 }}
          >
            <ListItemButton
              selected={Boolean(item.path && location.pathname === item.path)}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else if (item.path) {
                  navigate(item.path);
                }
              }}
              sx={{
                gap: "10px",
                padding: "20px",
                "&.Mui-selected": { backgroundColor: "#efefee" },
                "&.Mui-selected:hover": { backgroundColor: "#efefee" },
              }}
            >
              <ListItemIcon sx={{ color: "black", minWidth: "35px" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: 400,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 250,
          boxSizing: "border-box",
          position: "fixed",
          height: "100vh",
          overflow: "hidden",
        },
      }}
    >
      {DrawerList}
    </Drawer>
  );
}
