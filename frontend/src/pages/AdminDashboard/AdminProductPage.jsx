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
import { ToastContainer, toast } from "react-toastify";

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
  const [error, setError] = React.useState({});

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleOpen = async () => {
    try {
      const response = await axios.get(`${API_URL}/productSize`);
      setProductSize(response.data);
    } catch (error) {
      console.error(error);
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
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

    if (!image) {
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
      formData.append("image", image);

      const response = await axios.post(`${API_URL}/addProduct`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProduct((prod) => [...prod, response.data.product]);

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
    setProductName("");
    setSelectedProductSize("");
    setImage(null);
    setPreview("");
  };

  React.useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await axios.get(`${API_URL}/products`);
        setProduct(response.data);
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
        <AdminNavBar />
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
                  New Item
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
                        InputProps={{ readonly: true }}
                      />
                    </Box>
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
                    Add Item
                  </Button>
                </Box>
              </Box>
            </Fade>
          </Modal>
          <ToastContainer />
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
        <Box sx={{ mb: 6, mt: 12 }}>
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
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {product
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
