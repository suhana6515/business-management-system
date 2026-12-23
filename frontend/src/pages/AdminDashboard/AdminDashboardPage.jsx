import * as React from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import { API_URL } from "../../api";
import axios from "axios";
import SearchBar from "../../components/SearchBar";

export default function AdminDashboardPage() {
  const [stats, getStats] = React.useState(0);
  const [query, setQuery] = React.useState("");

  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
  };

  React.useEffect(() => {
    async function fetchStatistics() {
      try {
        const response = await axios.get(`${API_URL}/getStatistics`);
        getStats(response.data);
      } catch (error) {
        console.error("Failed to fetch statistics: ", error);
      }
    }
    fetchStatistics();
  }, []);

  return (
    <>
      <div>
        <SearchBar
          query={query}
          onSearchChange={handleSearchChange}
          placeholder="Search orders..."
        />
        <AdminSidebar />
      </div>

      <Box
        sx={{
          ml: "250px",
          mt: "64px",
          p: 3,
          boxSizing: "border-box",
          minHeight: "100vh",
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100px",
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 3,
            mb: 4,
            mt: 6,
          }}
        >
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
                Total Orders Today
              </Typography>
              <Typography sx={{ m: 2, fontSize: "16px", fontWeight: 500 }}>
                {stats.totalOrders}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
                Total Earnings Today
              </Typography>
              <Typography sx={{ m: 2, fontSize: "16px", fontWeight: 500 }}>
                {stats.totalEarnings}
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
                Low Stock Items
              </Typography>
              <Typography sx={{ m: 2, fontSize: "16px", fontWeight: 500 }}>
                {stats.lowStockItems}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </>
  );
}
