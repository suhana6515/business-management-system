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
import AddIcon from "@mui/icons-material/Add";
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
import RadioGroup from "@mui/material/RadioGroup";
import FormLabel from "@mui/material/FormLabel";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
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

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  minHeight: 300,
  maxWidth: "90%",
  maxHeight: "90vh",
  overflowY: "auto",
  bgcolor: "#fffaf0",
  boxShadow: 24,
  borderRadius: 2,
  p: 4,
};

export default function AdminProductPage() {
  const { token } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [productSize, setProductSize] = React.useState([]);
  const [selectedProductSize, setSelectedProductSize] = React.useState("");
  const [productName, setProductName] = React.useState("");
  const [image, setImage] = React.useState(null);
  const [preview, setPreview] = React.useState("");
  const [product, setProduct] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [value, setValue] = React.useState("Yes");
  const [quantity, setQuantity] = React.useState(1);
  const [error, setError] = React.useState({});
  const [deleteTarget, setDeleteTarget] = React.useState(null);
  const [editingProduct, setEditingProduct] = React.useState(null);
  const [filterAnchorEl, setFilterAnchorEl] = React.useState(null);
  const [filterColumn, setFilterColumn] = React.useState("payment_status");
  const [filterValue, setFilterValue] = React.useState("");
  const [filterOperator, setFilterOperator] = React.useState("=");
  const [query, setQuery] = React.useState("");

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
      const qty = Number(item.quantity);
      const target = Number(filterValue);
      if (filterOperator === "=") return qty === target;

      if (filterOperator === "<") return qty < target;

      if (filterOperator === ">") return qty > target;
    }
    return true;
  });

  const handleOpen = async () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const handleRadioBtn = (event) => {
    setValue(event.target.value);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const selectedSize =
    selectedProductSize === ""
      ? undefined
      : productSize.find(
          (size) =>
            Number(size.product_size_id) === Number(selectedProductSize),
        );

  const handleImageChange = (event) => {
    const selectedImage = event.target.files[0];
    if (!selectedImage) {
      return;
    }

    if (!selectedImage.type.startsWith("image/")) {
      toast.error("Invalid file type. Please upload an image.");
      event.target.value = "";
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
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
    setEditingProduct(product.product_id);
    setProductName(product.product_name);
    setSelectedProductSize(product.product_size_id);
    setImage(null);
    setPreview(`${API_URL}${product.image_url}`);
    setQuantity(product.quantity);
    setValue(product.top_picks ? "Yes" : "No");
    setError({});
    setOpen(true);
  };

  const validate = () => {
    const newErrors = {};
    const validNameRegex = /^[a-zA-Z ]+$/;

    if (!productName.trim()) {
      newErrors.productName = "Please enter a product name";
    } else if (!validNameRegex.test(productName.trim())) {
      newErrors.productName =
        "Product name can only contain letters and spaces";
    }

    if (!selectedProductSize) {
      newErrors.selectedProductSize = "Please select a size";
    }

    if (!image && !preview) {
      newErrors.image = "Please upload an product image";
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
      const formData = new FormData();
      formData.append("product_name", productName);
      formData.append("product_size_id", selectedProductSize);
      formData.append("quantity", quantity);
      formData.append("top_picks", value === "Yes" ? true : false);

      if (image) {
        formData.append("image", image);
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = editingProduct
        ? await axios.put(
            `${API_URL}/updateProduct/${editingProduct}`,
            formData,
            config,
          )
        : await axios.post(`${API_URL}/addProduct`, formData, config);

      const savedProduct = response.data.product;

      setProduct((prod) =>
        editingProduct
          ? prod.map((item) =>
              item.product_id === savedProduct.product_id ? savedProduct : item,
            )
          : [...prod, savedProduct],
      );

      notify();
      handleClose();
    } catch (error) {
      console.error("Failed to add the product: ", error);
    }
  };

  const notify = () => {
    if (validate()) {
      toast.success("Product added successfully!");
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setProductName("");
    setSelectedProductSize("");
    setImage(null);
    setPreview("");
    setQuantity(1);
    setValue("Yes");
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
          <Button
            variant="contained"
            onClick={handleOpen}
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              color: "black",
              backgroundColor: "transparent",
              textTransform: "none",
            }}
          >
            <AddIcon />
            Add Items
          </Button>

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
              <Box sx={style}>
                <Typography
                  id="transition-modal-title"
                  variant="h6"
                  component="h2"
                  sx={{
                    textAlign: "center",
                    fontWeight: 700,
                    color: "black",
                    mb: 3,
                  }}
                >
                  {editingProduct ? "Update Item" : "New Item"}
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
                  <Button
                    component="label"
                    sx={{
                      height: 120,
                      width: "100%",
                      border: "1.5px dashed black",
                      borderRadius: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      color: "black",
                      textTransform: "none",
                      overflow: "hidden",
                      "&:hover": {
                        bgcolor: "#f1eee5",
                        border: "1.5px dashed black",
                      },
                    }}
                  >
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleImageChange}
                    />

                    {preview ? (
                      <Box
                        component="img"
                        src={preview}
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <>
                        <AddIcon sx={{ fontSize: 35 }} />
                        <Typography fontSize={14}>Upload Image</Typography>
                      </>
                    )}
                  </Button>
                  {error.image && (
                    <p style={{ color: "red", fontSize: "14px" }}>
                      {error.image}
                    </p>
                  )}
                  <Box
                    sx={{
                      gap: 1,
                      display: "flex",
                      flexDirection: "column",
                      p: 0.5,
                    }}
                  >
                    <Typography>Name</Typography>
                    <TextField
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="Product name"
                      variant="outlined"
                      fullWidth
                      size="small"
                    />
                    {error.productName && (
                      <p style={{ color: "red", fontSize: "14px" }}>
                        {error.productName}
                      </p>
                    )}
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      justifyContent: "space-between",
                    }}
                  >
                    <Box
                      sx={{ gap: 1, display: "flex", flexDirection: "column" }}
                    >
                      <Typography>Product Size</Typography>
                      <Box sx={{ minWidth: 120, p: 0.5 }}>
                        <FormControl fullWidth>
                          <Select
                            value={selectedProductSize}
                            onChange={(e) => {
                              setSelectedProductSize(e.target.value);
                            }}
                            size="small"
                          >
                            {productSize.map((size) => (
                              <MenuItem
                                key={size.product_size_id}
                                value={size.product_size_id}
                              >
                                {size.size_name}
                              </MenuItem>
                            ))}
                          </Select>
                          {error.selectedProductSize && (
                            <p style={{ color: "red", fontSize: "14px" }}>
                              {error.selectedProductSize}
                            </p>
                          )}
                        </FormControl>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        gap: 1,
                        display: "flex",
                        flexDirection: "column",
                        p: 0.5,
                      }}
                    >
                      <Typography>Rate</Typography>

                      <TextField
                        value={selectedSize?.size_price ?? ""}
                        variant="outlined"
                        fullWidth
                        size="small"
                        inputprops={{ readonly: true }}
                      />
                    </Box>
                  </Box>
                  <Box
                    sx={{ gap: 1, display: "flex", flexDirection: "column" }}
                  >
                    <Typography>Quantity</Typography>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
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
                        inputprops={{ min: 0 }}
                        sx={{ width: 120, p: 0.5 }}
                      />
                      {error.quantity && (
                        <p style={{ color: "red", fontSize: "14px" }}>
                          {error.quantity}
                        </p>
                      )}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      gap: 4,
                      justifyContent: "space-between",
                    }}
                  >
                    <FormLabel sx={{ color: "black", mt: 1 }}>
                      {" "}
                      Top Picks{" "}
                    </FormLabel>
                    <RadioGroup
                      row
                      value={value}
                      onChange={handleRadioBtn}
                      sx={{
                        display: "flex",
                        gap: 4,
                        justifyContent: "space-between",
                        mr: 2,
                      }}
                    >
                      <FormControlLabel
                        value="Yes"
                        control={<Radio />}
                        label="Yes"
                      />
                      <FormControlLabel
                        value="No"
                        control={<Radio />}
                        label="No"
                      />
                    </RadioGroup>
                  </Box>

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
                      mt: 4,
                    }}
                  >
                    {editingProduct ? "Save Item" : "Add Item"}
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
                        <TableCell>{product.quantity}</TableCell>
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
