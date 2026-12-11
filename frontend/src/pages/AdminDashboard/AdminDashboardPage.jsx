import * as React from "react";
import Box from "@mui/material/Box";
import AdminNavBar from "./AdminNavBar";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import TablePagination from "@mui/material/TablePagination";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableContainer from "@mui/material/TableContainer";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import { API_URL } from "../../api";
import axios from "axios";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import ProductModal from "../../components/ProductModal";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Badge from "@mui/material/Badge";
import FilterListIcon from "@mui/icons-material/FilterList";
import Popover from "@mui/material/Popover";

export default function AdminDashboardPage() {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [order, setOrder] = React.useState([]);
  const [editingOrder, setEditingOrder] = React.useState(null);
  const [stats, getStats] = React.useState(0);
  const [filterAnchorEl, setFilterAnchorEl] = React.useState(null);
  const [filterColumn, setFilterColumn] = React.useState("payment_status");
  const [filterValue, setFilterValue] = React.useState("");
  const [query, setQuery] = React.useState("");

  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleEditOrder = (order) => {
    setEditingOrder(order);
  };

  const handleUpdateOrder = async (updatedFields) => {
    try {
      const response = await axios.put(
        `${API_URL}/updateOrder/${editingOrder.order_id}`,
        updatedFields,
      );

      const savedOrder = response.data.order;
      setOrder((prevOrders) =>
        prevOrders.map((order) =>
          order.order_id === savedOrder.order_id ? savedOrder : order,
        ),
      );
      setEditingOrder(null);
    } catch (error) {
      console.error("Failed to update the order: ", error);
    }
  };

  const handleOpenFilter = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };

  const handleColumnChange = (event) => {
    setFilterColumn(event.target.value);
    setFilterValue("");
    setPage(0);
  };

  const handleFilterValueChange = (event) => {
    setFilterValue(event.target.value);
    setPage(0);
  };

  const handleClearFilter = () => {
    setFilterValue("");
    setPage(0);
  };

  const formatDateOnly = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toISOString().split("T")[0];
  };

  const filteredOrders = order.filter((item) => {
    const searchLower = query.toLowerCase().trim();
    const matchesSearch =
      !searchLower ||
      item.order_code.toLowerCase().includes(searchLower) ||
      item.customer_name.toLowerCase().includes(searchLower) ||
      item.customer_number.toLowerCase().includes(searchLower) ||
      item.product_size?.size_name.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (!filterValue) return true;

    if (filterColumn === "payment_status") {
      return item.payment_status?.toLowerCase() === filterValue.toLowerCase();
    }
    if (filterColumn === "created_at") {
      return formatDateOnly(item.created_at) === filterValue;
    }
    if (filterColumn === "updated_at") {
      return formatDateOnly(item.updated_at) === filterValue;
    }
    return true;
  });

  React.useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await axios.get(`${API_URL}/getOrder`);
        setOrder(response.data.order);
      } catch (error) {
        console.error("Failed to fetch orders: ", error);
      }
    }
    fetchOrder();
  }, []);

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
        <AdminNavBar query={query} onSearchChange={handleSearchChange} />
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

        <Box
          sx={{
            mb: 6,
            mt: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <Typography
              sx={{
                fontSize: "17px",
                fontWeight: 600,
                color: "#252525",
                textAlign: "left",
              }}
            >
              Recent Orders
            </Typography>

            <Typography
              sx={{
                fontSize: "13px",
                color: "#888",
                mt: 0.5,
                textAlign: "left",
              }}
            >
              Overview of your latest orders
            </Typography>
          </div>
          <IconButton onClick={handleOpenFilter}>
            <Badge color="primary" variant="dot" invisible={!filterValue}>
              <FilterListIcon />
            </Badge>
          </IconButton>
          <Popover
            open={Boolean(filterAnchorEl)}
            anchorEl={filterAnchorEl}
            onClose={handleCloseFilter}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Box
              sx={{
                p: 2.5,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minWidth: 260,
              }}
            >
              <FormControl size="small" fullWidth>
                <InputLabel>Column</InputLabel>
                <Select
                  value={filterColumn}
                  label="Column"
                  onChange={handleColumnChange}
                >
                  <MenuItem value="payment_status">Payment Status</MenuItem>
                  <MenuItem value="created_at">Created Date</MenuItem>
                  <MenuItem value="updated_at">Updated Date</MenuItem>
                </Select>
              </FormControl>
              {filterColumn === "payment_status" ? (
                <FormControl size="small" fullWidth>
                  <InputLabel>Payment Status</InputLabel>
                  <Select
                    value={filterValue}
                    label="Payment Status"
                    onChange={handleFilterValueChange}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              ) : (
                <TextField
                  label="Select Date"
                  type="date"
                  size="small"
                  fullWidth
                  value={filterValue}
                  onChange={handleFilterValueChange}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}

              {filterValue && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleClearFilter}
                >
                  Clear Filter
                </Button>
              )}
            </Box>
          </Popover>
        </Box>
        {filteredOrders.length === 0 ? (
          <p className="state-message">No Data Found</p>
        ) : (
          <Paper
            elevation={0}
            sx={{
              mb: 2,
            }}
          >
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Order Id</TableCell>
                    <TableCell>Product</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Number</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell>Payment</TableCell>
                    <TableCell>Created Date</TableCell>
                    <TableCell>Updated Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((order) => (
                      <TableRow key={order.order_id}>
                        <TableCell>{order.order_code}</TableCell>
                        <TableCell>{order.product_size?.size_name}</TableCell>
                        <TableCell>{order.customer_name}</TableCell>
                        <TableCell>{order.customer_number}</TableCell>
                        <TableCell>{order.quantity}</TableCell>
                        <TableCell>{order.total_amount}</TableCell>
                        <TableCell>{order.payment_status}</TableCell>
                        <TableCell>{order.created_at}</TableCell>
                        <TableCell>{order.updated_at}</TableCell>
                        <TableCell sx={{ alignItems: "center" }}>
                          <IconButton
                            size="large"
                            onClick={() => handleEditOrder(order)}
                          >
                            {<EditIcon sx={{ color: "black" }} />}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredOrders.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                borderTop: "1px solid #eee",
                ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                  {
                    fontSize: "13px",
                    color: "#777",
                  },
              }}
            />
          </Paper>
        )}
      </Box>

      {editingOrder && (
        <ProductModal
          order={editingOrder}
          onSave={handleUpdateOrder}
          onClose={() => setEditingOrder(null)}
        />
      )}
    </>
  );
}
