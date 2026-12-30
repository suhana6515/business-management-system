import * as React from "react";
import { Link } from "react-router-dom";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import { API_URL } from "../../api";
import axios from "axios";
import SearchBar from "../../components/SearchBar";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
  Filler,
);
import { Chart } from "react-chartjs-2";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

export default function AdminDashboardPage() {
  const [stats, getStats] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");

  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
  };

  React.useEffect(() => {
    async function fetchStatistics() {
      try {
        const response = await axios.get(`${API_URL}/getStatistics`, {
          params: {
            fromDate: fromDate,
            toDate: toDate,
          },
        });
        getStats(response.data);
      } catch (error) {
        console.error("Failed to fetch statistics: ", error);
      }
    }
    fetchStatistics();
  }, [fromDate, toDate]);

  const chartData = {
    labels: stats.chartLabels || [],
    datasets: [
      {
        label: "Daily Revenue",
        data: stats.dailyRevenue || Array(30).fill(0),
        borderColor: "#1976d2",
        backgroundColor: "rgba(25, 118, 210, 0.15)",
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    plugins: {
      legend: {
        position: "top",
      },
    },
    scales: {
      x: {
        ticks: {
          maxTicksLimit: 10,
        },
      },
    },
  };

  const customerChartData = {
    labels: ["New Customers", "Repeating Customers"],
    datasets: [
      {
        data: [
          stats.customerBreakdown?.new,
          stats.customerBreakdown?.repeating,
        ],
        backgroundColor: [`rgba(255, 99, 132, 0.2)`, `rgba(54, 162, 235, 0.2)`],
        hoverBackgroundColor: [
          `rgba(255, 99, 132, 0.2)`,
          `rgba(54, 162, 235, 0.2)`,
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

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
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
                  Low Stock Items
                </Typography>
                <Typography
                  component={Link}
                  to="/admin/inventory?lowStock=true"
                  sx={{
                    fontSize: "16px",
                    fontWeight: 500,
                    color: "black",
                  }}
                >
                  View Stock
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography
                  sx={{
                    m: 2,
                    fontSize: "16px",
                    fontWeight: 500,
                    textAlign: "left",
                  }}
                >
                  {stats.lowStockItems}
                </Typography>
                <WarningAmberIcon sx={{ m: 2 }} />
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ display: "flex", gap: 3 }}>
          <Card sx={{ width: "50%", p: 2 }}>
            <CardContent>
              <Box sx={{ width: "100%", height: "350px", mb: 4 }}>
                <Chart type="line" data={chartData} options={chartOptions} />
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1.5,
                  mb: 2.5,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <TextField
                    label="From"
                    type="date"
                    size="small"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ width: 150 }}
                  />
                  <TextField
                    label="To"
                    type="date"
                    size="small"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: fromDate || undefined },
                    }}
                    sx={{ width: 150 }}
                  />
                  {(fromDate || toDate) && (
                    <Button
                      variant="text"
                      color="inherit"
                      size="small"
                      onClick={() => {
                        setFromDate("");
                        setToDate("");
                      }}
                      sx={{ minWidth: "auto", px: 1 }}
                    >
                      Clear
                    </Button>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ width: "50%", p: 2 }}>
            <CardContent>
              <Box sx={{ position: "relative", width: "100%", height: 300 }}>
                <Chart
                  type="doughnut"
                  data={customerChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ display: "flex", gap: 3, mt: 3 }}>
          <Card
            sx={{
              borderRadius: 3,
              width: "350px",
              mt: 3,
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 18 }}>
                TOP 3 PRODUCTS
              </Typography>
              {(stats.topSellingProducts || []).length === 0 ? (
                <Typography>No Sales Data</Typography>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mt: 4,
                  }}
                >
                  {(stats.topSellingProducts || []).map((product, index) => (
                    <Box
                      key={product.product_id}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        py: 1.75,
                        borderBottom: index < 4 ? "1px solid #eee" : "none",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          sx={{
                            width: 28,
                            color: "text.secondary",
                            fontWeight: 600,
                          }}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </Typography>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 600 }}>
                            {product.name}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: 12,
                            mt: 0.4,
                          }}
                        >
                          {product.size} · {product.totalSold} sold
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>

          <Card
            sx={{
              borderRadius: 3,
              width: "350px",
              mt: 3,
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 18 }}>
                UNSOLD PRODUCTS
              </Typography>
              {(stats.unsoldProducts || []).length === 0 ? (
                <Typography>No Sales Data</Typography>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mt: 4,
                  }}
                >
                  {(stats.unsoldProducts || []).map((product, index) => (
                    <Box
                      key={product.product_id}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 2,
                        py: 1.75,
                        borderBottom: index < 4 ? "1px solid #eee" : "none",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          sx={{
                            width: 28,
                            color: "text.secondary",
                            fontWeight: 600,
                          }}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </Typography>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 600 }}>
                            {product.name}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: 12,
                            mt: 0.4,
                          }}
                        >
                          {product.size}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </>
  );
}
