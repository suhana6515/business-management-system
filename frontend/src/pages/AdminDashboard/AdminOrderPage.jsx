import * as React from "react";
import TablePagination from "@mui/material/TablePagination";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableContainer from "@mui/material/TableContainer";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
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
import { API_URL } from "../../api";
import axios from "axios";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import { useAuth } from "../../context/AuthContext";
import SearchBar from "../../components/SearchBar";

export default function AdminOrderPage() {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [order, setOrder] = React.useState([]);
  const [editingOrder, setEditingOrder] = React.useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = React.useState(null);
  const [filterColumn, setFilterColumn] = React.useState("order_status");
  const [filterValue, setFilterValue] = React.useState("");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [query, setQuery] = React.useState("");

  const { token } = useAuth();

  const hasActiveFilter = Boolean(filterValue || fromDate || toDate);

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

  const handleEditOrder = async (order) => {
    try {
      const { data } = await axios.get(
        `${API_URL}/productName/${order?.product.product_name}`,
      );
      const { data: products } = await axios.get(`${API_URL}/products`);

      setEditingOrder({
        ...order,
        availableProductSizes: data.map((item) => item.product_size),
        availableProductNames: [
          ...new Set(products.map((item) => item.product_name)),
        ],
      });
    } catch (error) {
      console.error("Failed to fetch product sizes: ", error);
    }
  };

  const handleUpdateOrder = async (updatedFields) => {
    try {
      const response = await axios.put(
        `${API_URL}/updateOrder/${editingOrder.order_id}`,
        updatedFields,
        { headers: { Authorization: `Bearer ${token}` } },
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
    setFromDate("");
    setToDate("");
    setPage(0);
  };

  const handleFilterValueChange = (event) => {
    setFilterValue(event.target.value);
    setPage(0);
  };

  const handleClearFilter = () => {
    setFilterValue("");
    setFromDate("");
    setToDate("");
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
      item.customer_name.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (filterColumn === "order_status") {
      if (!filterValue) return true;
      return item.order_status?.toLowerCase() === filterValue.toLowerCase();
    }
    if (filterColumn === "created_at" || filterColumn === "updated_at") {
      if (!fromDate && !toDate) return true;

      const itemDate = formatDateOnly(item[filterColumn]);
      if (!itemDate) return false;
      if (fromDate && itemDate < fromDate) return false;
      if (toDate && itemDate > toDate) return false;
      return true;
    }
    return true;
  });

  React.useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await axios.get(`${API_URL}/getOrder`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrder(response.data.order);
      } catch (error) {
        console.error("Failed to fetch orders: ", error);
      }
    }
    fetchOrder();
  }, [token]);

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
            <Badge color="primary" variant="dot" invisible={!hasActiveFilter}>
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
                  <MenuItem value="order_status">Order Status</MenuItem>
                  <MenuItem value="created_at">Created Date</MenuItem>
                  <MenuItem value="updated_at">Updated Date</MenuItem>
                </Select>
              </FormControl>
              {filterColumn === "order_status" ? (
                <FormControl size="small" fullWidth>
                  <InputLabel>Order Status</InputLabel>
                  <Select
                    value={filterValue}
                    label="Order Status"
                    onChange={handleFilterValueChange}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Paid">Paid</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              ) : (
                <Box sx={{ display: "flex", gap: 1, flexDirection: "row" }}>
                  <TextField
                    label="From"
                    type="date"
                    size="small"
                    fullWidth
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      setPage(0);
                    }}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    label="To"
                    type="date"
                    size="small"
                    fullWidth
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      setPage(0);
                    }}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: fromDate || undefined },
                    }}
                  />
                </Box>
              )}

              {hasActiveFilter && (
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
                    <TableCell>Product Name</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Number</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell>Status</TableCell>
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
                        <TableCell>{order.product.product_name}</TableCell>
                        <TableCell>{order.product_size?.size_name}</TableCell>
                        <TableCell>{order.customer_name}</TableCell>
                        <TableCell>{order.customer_number}</TableCell>
                        <TableCell>{order.quantity}</TableCell>
                        <TableCell>{order.total_amount}</TableCell>
                        <TableCell>{order.order_status}</TableCell>
                        <TableCell>
                          {formatDateOnly(order.created_at)}
                        </TableCell>
                        <TableCell>
                          {formatDateOnly(order.updated_at)}
                        </TableCell>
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

        {editingOrder && (
          <ProductModal
            order={editingOrder}
            productOptions={editingOrder.availableProductNames}
            onSave={handleUpdateOrder}
            onClose={() => setEditingOrder(null)}
          />
        )}
      </Box>
    </>
  );
}
