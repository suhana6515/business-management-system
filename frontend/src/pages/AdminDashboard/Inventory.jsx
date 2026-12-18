import * as React from "react";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Fade from "@mui/material/Fade";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import AdminNavBar from "./AdminNavBar";
import AdminSidebar from "./AdminSidebar";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { API_URL } from "../../api";
import { useAuth } from "../../context/AuthContext";
import TablePagination from "@mui/material/TablePagination";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Paper from "@mui/material/Paper";
import { toast } from "react-toastify";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Badge from "@mui/material/Badge";
import Popover from "@mui/material/Popover";
import FilterListIcon from "@mui/icons-material/FilterList";
import InputLabel from "@mui/material/InputLabel";
import CloseIcon from "@mui/icons-material/Close";
import InputAdornment from "@mui/material/InputAdornment";

export default function AdminProductPage() {
  const { token } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [productSize, setProductSize] = React.useState([]);
  const [selectedProductName, setSelectedProductName] = React.useState("");
  const [product, setProduct] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [quantity, setQuantity] = React.useState(1);
  const [error, setError] = React.useState({});
  const [deleteTarget, setDeleteTarget] = React.useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = React.useState(null);
  const [filterColumn, setFilterColumn] = React.useState("size_name");
  const [filterValue, setFilterValue] = React.useState("");
  const [filterOperator, setFilterOperator] = React.useState("=");
  const [query, setQuery] = React.useState("");
  const [selectedProduct, setSelectedProduct] = React.useState(null);
  const [actionType, setActionType] = React.useState("add");

  const numberColumn = Array.from({ length: 20 }, (_, i) => i + 1);

  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
  };

  const handleOpenFilter = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };

  const handleColumnChange = (event) => {
    setFilterOperator("=");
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

  const handleOperatorChange = (event) => {
    setFilterOperator(event.target.value);
    setPage(0);
  };

  const filteredProducts = product.filter((item) => {
    const searchLower = query.toLowerCase();
    const matchesSearch =
      !searchLower || item.product_name.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (!filterValue) return true;

    if (filterColumn === "size_name") {
      return (
        item.product_size?.size_name?.toLowerCase() ===
        filterValue.toLowerCase()
      );
    }

    if (filterColumn === "top_picks") {
      const label = item.top_picks ? "Yes" : "No";
      return label === filterValue;
    }

    if (filterColumn === "quantity") {
      const qty = Number(item.product_quantity?.quantity);
      const target = Number(filterValue);
      if (filterOperator === "=") return qty === target;

      if (filterOperator === "<") return qty < target;

      if (filterOperator === ">") return qty > target;
    }
    return true;
  });

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleDeleteProduct = async (id) => {
    try {
      await axios.delete(`${API_URL}/deleteProduct/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setProduct((items) => items.filter((item) => item.product_id !== id));
      setDeleteTarget(null);
      toast.success("The product is deleted successfully!");
    } catch (error) {
      console.error("Failed to delete the product: ", error);
      toast.error("Failed to delete the product. Please try again.");
    }
  };

  const handleEditProduct = async (product) => {
    setSelectedProduct(product);
    setActionType("add");
    setSelectedProductName(product.product_name);
    setQuantity(1);
    setError({});
    setOpen(true);
  };

  const validate = () => {
    const newErrors = {};

    const current = Number(selectedProduct?.product_quantity?.quantity ?? 0);

    if (!Number(quantity) || Number(quantity) <= 0) {
      newErrors.quantity = "Enter a positive whole number";
    } else if (actionType === "subtract" && Number(quantity) > current) {
      newErrors.quantity = "Cannot subtract more than the available quantity";
    }

    if (!selectedProductName) {
      newErrors.productName = "Please select a product name";
    }

    if (quantity === "" || Number(quantity) < 0) {
      newErrors.quantity = "Please enter a valid quantity";
    }

    setError(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    try {
      const existingQty = Number(
        selectedProduct?.product_quantity?.quantity ?? 0,
      );
      const updatedTotalQty =
        actionType === "add"
          ? existingQty + Number(quantity)
          : existingQty - Number(quantity);

      const response = await axios.put(
        `${API_URL}/updateProduct/${selectedProduct.product_id}`,
        { quantity: updatedTotalQty },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const savedProduct = response.data.product;

      setProduct((prod) =>
        prod.map((item) =>
          item.product_id === savedProduct.product_id ? savedProduct : item,
        ),
      );

      if (validate()) {
        toast.success("Quantity edited successfully!");
      }
      handleClose();
    } catch (error) {
      console.error("Failed to edit the quantity: ", error);
    }
  };

  const resetForm = () => {
    setActionType("add");
    setSelectedProductName("");
    setQuantity(1);
    setError({});
  };

  React.useEffect(() => {
    async function fetchProduct() {
      try {
        const [productResponse, sizeResponse] = await Promise.all([
          await axios.get(`${API_URL}/products`),
          await axios.get(`${API_URL}/productSize`),
        ]);
        setProduct(productResponse.data);
        setProductSize(sizeResponse.data);
      } catch (error) {
        console.error(error);
      }
    }
    fetchProduct();
  }, []);

  return (
    <>
      <div>
        <AdminSidebar />
        <AdminNavBar query={query} onSearchChange={handleSearchChange} />
      </div>
      <div>
        <Box
          sx={{
            ml: "calc(100% - 240px)",
            p: 3,
          }}
        >
          <Modal
            open={open}
            onClose={handleClose}
            closeAfterTransition
            slots={{ backdrop: Backdrop }}
            slotProps={{
              backdrop: {
                timeout: 500,
              },
            }}
          >
            <Fade in={open}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 300,
                  minHeight: 200,
                  maxWidth: "90%",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  bgcolor: "#fffaf0",
                  boxShadow: 24,
                  borderRadius: 2,
                  p: 4,
                }}
              >
                <CloseIcon
                  className="close-icon"
                  onClick={handleClose}
                  sx={{ mt: 2 }}
                />
                <Typography
                  id="transition-modal-title"
                  component="h6"
                  sx={{
                    textAlign: "left",
                    fontWeight: 600,
                    fontSize: 18,
                    color: "black",
                    mb: 3,
                  }}
                >
                  Edit - {selectedProductName}
                </Typography>
                <Box
                  component="form"
                  onSubmit={handleSubmit}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                  }}
                  noValidate
                >
                  <Typography>
                    Quantity: {selectedProduct?.product_quantity?.quantity || 0}
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Button
                      type="button"
                      variant={
                        actionType === "subtract" ? "contained" : "outlined"
                      }
                      sx={{
                        fontWeight: 600,
                        color: actionType === "subtract" ? "white" : "gray",
                        borderColor: "gray",
                        bgcolor:
                          actionType === "subtract" ? "#a6a4a4" : "transparent",
                      }}
                      size="small"
                      onClick={() => setActionType("subtract")}
                    >
                      -
                    </Button>

                    <TextField
                      type="number"
                      size="small"
                      value={quantity}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (value === "") {
                          setQuantity("");
                        } else {
                          setQuantity(Math.max(0, Number(value)));
                        }
                      }}
                      slotProps={{
                        input: {
                          startAdornment:
                            actionType === "subtract" ? (
                              <InputAdornment position="start">
                                -
                              </InputAdornment>
                            ) : null,
                        },
                      }}
                      sx={{ width: 300, p: 0.5 }}
                      inputProps={{ min: 1, step: 1 }}
                    />

                    <Button
                      type="button"
                      variant={actionType === "add" ? "contained" : "outlined"}
                      sx={{
                        fontWeight: 600,
                        color: actionType === "add" ? "white" : "gray",
                        borderColor: "gray",
                        bgcolor:
                          actionType === "add" ? "#a6a4a4" : "transparent",
                      }}
                      size="small"
                      onClick={() => setActionType("add")}
                    >
                      +
                    </Button>
                  </Box>

                  {error.quantity && (
                    <p style={{ color: "red", fontSize: "14px" }}>
                      {error.quantity}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="contained"
                    sx={{
                      display: "block",
                      mx: "auto",
                      width: 130,
                      color: "black",
                      bgcolor: "transparent",
                      textTransform: "none",
                      mt: 2,
                    }}
                  >
                    Update
                  </Button>
                </Box>
              </Box>
            </Fade>
          </Modal>
        </Box>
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
          }}
        >
          <Typography
            sx={{
              fontSize: "17px",
              fontWeight: 600,
              color: "#252525",
              textAlign: "left",
            }}
          >
            Available Products
          </Typography>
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
                  <MenuItem value="size_name">Product Size</MenuItem>
                  <MenuItem value="top_picks">Top Picks</MenuItem>
                  <MenuItem value="quantity">Quantity</MenuItem>
                </Select>
              </FormControl>
              {filterColumn === "size_name" && (
                <FormControl size="small" fullWidth>
                  <InputLabel>Product Size</InputLabel>
                  <Select
                    value={filterValue}
                    label="Product Size"
                    onChange={handleFilterValueChange}
                  >
                    {productSize.map((size) => (
                      <MenuItem
                        key={size.product_size_id}
                        value={size.size_name}
                      >
                        {size.size_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {filterColumn === "top_picks" && (
                <FormControl size="small" fullWidth>
                  <InputLabel>Top Picks</InputLabel>
                  <Select
                    value={filterValue}
                    label="Top Picks"
                    onChange={handleFilterValueChange}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No</MenuItem>
                  </Select>
                </FormControl>
              )}
              <Box sx={{ display: "flex", gap: 1.5 }}>
                {filterColumn === "quantity" && (
                  <FormControl size="small" fullWidth>
                    <InputLabel>Operator</InputLabel>
                    <Select
                      value={filterOperator}
                      label="Operator"
                      onChange={handleOperatorChange}
                    >
                      <MenuItem value="=">"="</MenuItem>
                      <MenuItem value="<">&lt;</MenuItem>
                      <MenuItem value=">">&gt;</MenuItem>
                    </Select>
                  </FormControl>
                )}

                {filterColumn === "quantity" && (
                  <FormControl size="small" fullWidth>
                    <InputLabel>Quantity</InputLabel>
                    <Select
                      value={filterValue}
                      label="Quantity"
                      onChange={handleFilterValueChange}
                    >
                      {numberColumn.map((num) => (
                        <MenuItem key={num} value={num}>
                          {num}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Box>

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

        {filteredProducts.length === 0 ? (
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
                    <TableCell>Product Name</TableCell>
                    <TableCell>ID</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Top Picks</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((product) => (
                      <TableRow key={product.product_id}>
                        <TableCell>{product.product_name}</TableCell>
                        <TableCell>{product.product_id}</TableCell>
                        <TableCell>
                          {product.product_size?.size_name ?? "-"}
                        </TableCell>
                        <TableCell>
                          {product.product_size?.size_price ?? "-"}
                        </TableCell>
                        <TableCell>
                          {product.product_quantity?.quantity ?? 0}
                        </TableCell>
                        <TableCell>
                          {product.top_picks ? "Yes" : "No"}
                        </TableCell>
                        <TableCell sx={{ alignItems: "center" }}>
                          <IconButton
                            size="large"
                            onClick={() => setDeleteTarget(product)}
                          >
                            {<DeleteIcon sx={{ color: "black" }} />}
                          </IconButton>
                          <Dialog
                            open={deleteTarget !== null}
                            keepMounted
                            onClose={() => setDeleteTarget(null)}
                          >
                            <DialogContent>
                              <DialogContentText>
                                Are you sure you want to delete this product?
                                This action cannot be undone.
                              </DialogContentText>
                            </DialogContent>
                            <DialogActions>
                              <Button onClick={() => setDeleteTarget(null)}>
                                No
                              </Button>
                              <Button
                                onClick={() =>
                                  handleDeleteProduct(deleteTarget.product_id)
                                }
                              >
                                Yes
                              </Button>
                            </DialogActions>
                          </Dialog>
                          <IconButton
                            size="large"
                            onClick={() => handleEditProduct(product)}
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
              count={filteredProducts.length}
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
    </>
  );
}
