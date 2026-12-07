import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import ProductionQuantityLimitsIcon from "@mui/icons-material/ProductionQuantityLimits";
import { useNavigate } from "react-router-dom";

export default function TemporaryDrawer() {
  const navigate = useNavigate();
  const sidebarIcon = [
    {
      text: "Dashboard",
      icon: <SpaceDashboardIcon />,
      path: "/admin/dashboard",
    },
    {
      text: "Products",
      icon: <ProductionQuantityLimitsIcon />,
      path: "/admin/product",
    },
    { text: "Sales", icon: <TrendingUpIcon /> },
    { text: "Settings", icon: <SettingsIcon /> },
    { text: "Logout", icon: <LogoutIcon /> },
  ];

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
              onClick={() => navigate(item.path)}
              sx={{
                gap: "10px",
                padding: "20px",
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
