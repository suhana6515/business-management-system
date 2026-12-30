import * as React from "react";
import ProductModal from "../../components/ProductModal";
import { API_URL } from "../../api";
import axios from "axios";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import { useAuth } from "../../context/AuthContext";
import SearchBar from "../../components/SearchBar";
import Filter from "../../components/Filter";
import TableData from "../../components/Table";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import { useSort } from "../../components/Sort";

export default function AdminOrderPage() {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [orders, setOrders] = React.useState([]);
  const [editingOrder, setEditingOrder] = React.useState(null);
  const [filterColumn, setFilterColumn] = React.useState("order_status");
  const [filterValue, setFilterValue] = React.useState("");
  const [fromDate, setFromDate] = React.useState("");
  const [toDate, setToDate] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);

  const { token } = useAuth();

  const filterColumns = [
    {
      value: "order_status",
      label: "Order Status",
      type: "select",
      options: [
        { value: "Pending", label: "Pending" },
        { value: "Paid", label: "Paid" },
        { value: "Cancelled", label: "Cancelled" },
      ],
    },
    {
      value: "created_at",
      label: "Created Date",
      type: "date",
    },
    {
      value: "updated_at",
      label: "Updated Date",
      type: "date",
    },
  ];

  const filterRows = [
    { id: "order_code", label: "Order Id", render: (row) => row.order_code },
    {
      id: "product_name",
      label: "Product Name",
      render: (row) => row.product?.product_name,
      sortable: true,
      sortValue: (row) => row.product?.product_name ?? "",
    },
    {
      id: "product_size",
      label: "Product Size",
      render: (row) => row.product_size?.size_name ?? "-",
      sortable: true,
      sortValue: (row) => row.product_size?.size_name ?? "",
    },
    {
      id: "size_price",
      label: "Price",
      render: (row) => row.product_size?.size_price ?? "-",
      sortable: true,
      sortValue: (row) => row.product_size?.size_price ?? "",
    },
    {
      id: "customer_name",
      label: "Name",
      render: (row) => row.customer_name,
      sortable: true,
      sortValue: (row) => row.customer_name ?? "",
    },
    {
      id: "customer_number",
      label: "Number",
      render: (row) => row.customer_number,
      sortable: true,
      sortValue: (row) => row.customer_number ?? "",
    },
    {
      id: "quantity",
      label: "Quantity",
      render: (row) => row.quantity ?? 0,
      sortable: true,
      sortValue: (row) => row.quantity ?? 0,
    },
    {
      id: "total_amount",
      label: "Total",
      render: (row) => row.total_amount,
      sortable: true,
      sortValue: (row) => row.total_amount,
    },
    {
      id: "order_status",
      label: "Status",
      render: (row) => row.order_status,
      sortable: true,
      sortValue: (row) => row.order_status,
    },
    {
      id: "created_at",
      label: "Created At",
      render: (row) => formatDateOnly(row.created_at),
      sortable: true,
      sortValue: (row) => formatDateOnly(row.created_at),
    },
    {
      id: "updated_at",
      label: "Updated At",
      render: (row) => formatDateOnly(row.updated_at),
      sortable: true,
      sortValue: (row) => formatDateOnly(row.updated_at),
    },
    {
      id: "actions",
      label: "Actions",
      render: (row) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton size="large" onClick={() => handleEditOrder(row)}>
            {<EditIcon sx={{ color: "black" }} />}
          </IconButton>
        </Box>
      ),
    },
  ];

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
        ...orders,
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
      setOrders((prevOrders) =>
        prevOrders.map((orders) =>
          orders.order_id === savedOrder.order_id ? savedOrder : orders,
        ),
      );
      setEditingOrder(null);
    } catch (error) {
      console.error("Failed to update the order: ", error);
    }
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

  const filteredOrders = orders.filter((item) => {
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

  const { order, orderBy, sortedData, handleRequestSort } = useSort(
    filteredOrders,
    filterRows,
  );

  React.useEffect(() => {
    async function fetchOrder() {
      setIsLoading(true);

      try {
        const response = await axios.get(`${API_URL}/getOrder`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(response.data.order);
      } catch (error) {
        console.error("Failed to fetch orders: ", error);
      } finally {
        setIsLoading(false);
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
          <Filter
            columns={filterColumns}
            filterColumn={filterColumn}
            filterValue={filterValue}
            onColumnChange={handleColumnChange}
            onFilterValueChange={handleFilterValueChange}
            onClearFilter={handleClearFilter}
            fromDate={fromDate}
            toDate={toDate}
            onFromDateChange={(e) => setFromDate(e.target.value)}
            onToDateChange={(e) => setToDate(e.target.value)}
          />
        </Box>
        <TableData
          filteredOrders={sortedData}
          page={page}
          columns={filterRows}
          rowsPerPage={rowsPerPage}
          handleChangePage={handleChangePage}
          getRowId={(row) => row.order_id}
          handleChangeRowsPerPage={handleChangeRowsPerPage}
          isLoading={isLoading}
          order={order}
          orderBy={orderBy}
          handleRequestSort={handleRequestSort}
        />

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
