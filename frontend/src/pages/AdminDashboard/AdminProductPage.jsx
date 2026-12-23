import * as React from "react";
import Box from "@mui/material/Box";
import AdminSideBar from "../AdminDashboard/AdminSidebar";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import Typography from "@mui/material/Typography";
import axios from "axios";
import { API_URL } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormLabel from "@mui/material/FormLabel";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import TablePagination from "@mui/material/TablePagination";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import Paper from "@mui/material/Paper";
import TableHead from "@mui/material/TableHead";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Autocomplete from "@mui/material/Autocomplete";
import Stack from "@mui/material/Stack";
import SearchBar from "../../components/SearchBar";

export default function Inventory() {
  const [open, setOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState(null);
  const [productName, setProductName] = React.useState("");
  const [selectedProductSize, setSelectedProductSize] = React.useState("");
  const [image, setImage] = React.useState(null);
  const [preview, setPreview] = React.useState(null);
  const [error, setError] = React.useState({});
  const [value, setValue] = React.useState("Yes");
  const [product, setProduct] = React.useState([]);
  const [productSize, setProductSize] = React.useState([]);
  const [deleteTarget, setDeleteTarget] = React.useState(null);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const [query, setQuery] = React.useState("");

  const { token } = useAuth();

  const handleSearchChange = (newQuery) => {
    setQuery(newQuery);
  };

  const selectedSize =
    selectedProductSize === ""
      ? undefined
      : productSize.find(
          (size) =>
            Number(size.product_size_id) === Number(selectedProductSize),
        );

  const hasSize = (sizeId) =>
    product.some(
      (item) =>
        item.product_name === productName && item.product_size_id === sizeId,
    );

  const handleOpen = async () => {
    setOpen(true);
  };

  const handleClose = async () => {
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

  const handleRadioBtn = (event) => {
    setValue(event.target.value);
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

      editingProduct
        ? validate()
          ? toast.success("Product Edited Successfully!")
          : null
        : validate()
          ? toast.success("Product added successfully!")
          : null;

      handleClose();
    } catch (error) {
      console.error("Failed to add the product: ", error);
    }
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
    setValue(product.top_picks ? "Yes" : "No");
    setError({});
    setOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setProductName("");
    setSelectedProductSize("");
    setImage(null);
    setPreview("");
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
        <SearchBar
          query={query}
          onSearchChange={handleSearchChange}
          placeholder="Search orders..."
        />
        <AdminSideBar />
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
              <Box
                sx={{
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
                }}
              >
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
                    <Stack spacing={2}>
                      <Autocomplete
                        freeSolo
                        options={[
                          ...new Set(product.map((item) => item.product_name)),
                        ]}
                        value={productName}
                        inputValue={productName}
                        onChange={(_, newValue) =>
                          setProductName(newValue ?? "")
                        }
                        onInputChange={(_, newInputValue) =>
                          setProductName(newInputValue ?? "")
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Product name"
                            variant="outlined"
                            fullWidth
                            size="small"
                          />
                        )}
                      />
                    </Stack>

                    {error.productName && error.selectedProductName && (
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
                                disabled={hasSize(size.product_size_id)}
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
                        gap: 4,
                        p: 2,
                      }}
                    >
                      <Typography>Rate</Typography>
                      Rs.{selectedSize?.size_price ?? ""}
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
                      Top Picks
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
            All Products
          </Typography>
        </Box>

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
                  <TableCell>Top Picks</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {product
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((p) => (
                    <TableRow key={p.product_id}>
                      <TableCell>{p.product_name}</TableCell>
                      <TableCell>{p.product_id}</TableCell>
                      <TableCell>{p.product_size?.size_name ?? "-"}</TableCell>
                      <TableCell>{p.product_size?.size_price ?? "-"}</TableCell>
                      <TableCell>{p.top_picks ? "Yes" : "No"}</TableCell>
                      <TableCell sx={{ alignItems: "center" }}>
                        <IconButton
                          size="large"
                          onClick={() => setDeleteTarget(p)}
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
                              Are you sure you want to delete this product? This
                              action cannot be undone.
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
                          onClick={() => handleEditProduct(p)}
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
            count={product.length}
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
      </Box>
    </>
  );
}
