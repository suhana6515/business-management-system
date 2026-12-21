import { useState } from "react";
import { MdClose } from "react-icons/md";
import axios from "axios";
import { API_URL } from "../api";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";

function ProductModal({
  product,
  openModal,
  setOpenModal,
  onPurchase,
  order,
  onClose,
  onSave,
  productOptions,
}) {
  const [productSizes, setProductSizes] = useState(
    () => order?.availableProductSizes ?? [],
  );
  const [selectedSizeId, setSelectedSizeId] = useState(
    () => order?.product_size_id || null,
  );
  const [quantity, setQuantity] = useState(() => order?.quantity || 1);
  const [orderStatus, setOrderStatus] = useState(
    () => order?.order_status ?? "Pending",
  );

  const [productName, setProductName] = useState(
    () => order?.product?.product_name ?? "",
  );

  const isEditMode = Boolean(order);
  const isVisible = isEditMode || openModal;

  const minimumQuantity = 1;
  const maximumQuantity = 20;

  const targetProductName = isEditMode
    ? order?.product?.product_name
    : product?.product_name;

  const handleOpenModal = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/productName/${targetProductName}`,
      );
      setProductSizes(response.data.map((item) => item.product_size));
      setProductName(targetProductName);

      if (isEditMode) {
        setSelectedSizeId(
          order?.product_size_id || order?.product?.product_size_id || null,
        );
        setQuantity(order?.quantity || 1);
      }

      if (setOpenModal) {
        setOpenModal(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleClose = () => {
    if (isEditMode) {
      onClose?.();
    } else if (setOpenModal) {
      setOpenModal(false);
    }
  };

  const handleSizeChange = (event) => {
    setSelectedSizeId(Number(event.target.value));
  };

  const handleQuantityLimit = (event) => {
    const value = event.target.value;

    if (value === "") {
      setQuantity("");
      return;
    }

    const number = Number(value);

    if (number < minimumQuantity) {
      setQuantity(minimumQuantity);
      return;
    }

    if (number > maximumQuantity) {
      setQuantity(maximumQuantity);
      return;
    }

    setQuantity(number);
  };

  const selectedSize = productSizes.find(
    (option) => option.product_size_id === selectedSizeId,
  );

  const totalPrice = selectedSize
    ? Number(selectedSize.size_price) * quantity
    : 0;

  const handleProductSelect = async (newProductName) => {
    setProductName(newProductName);
    if (!newProductName) {
      setProductSizes([]);
      setSelectedSizeId(null);
      return;
    }
    try {
      const response = await axios.get(
        `${API_URL}/productName/${newProductName}`,
      );
      const sizes = response.data.map((item) => item.product_size);
      setProductSizes(sizes);
    } catch (error) {
      console.error("Failed to fetch product sizes: ", error);
    }
  };

  return (
    <>
      {!isEditMode && (
        <button className="open-modal-button" onClick={handleOpenModal}>
          Add to Cart
        </button>
      )}

      {isVisible ? (
        <>
          <div className={`modal ${isEditMode ? "edit-order-modal" : ""}`}>
            {isEditMode && (
              <Box
                sx={{
                  gap: 1,
                  display: "flex",
                  flexDirection: "column",
                  p: 0.5,
                  mt: 3,
                }}
              >
                <Stack spacing={2}>
                  <Autocomplete
                    options={productOptions}
                    value={productName}
                    inputValue={productName}
                    onChange={(_, newValue) =>
                      handleProductSelect(newValue ?? "")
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
              </Box>
            )}

            <MdClose className="close-icon" onClick={handleClose} />
            <h4>Select a size</h4>
            {productSizes.map((option) => (
              <div className="size-option" key={option.product_size_id}>
                <input
                  type="radio"
                  name="size"
                  id={`size-${option.product_size_id}`}
                  value={option.product_size_id}
                  checked={selectedSizeId === option.product_size_id}
                  onChange={handleSizeChange}
                />
                <label htmlFor={`size-${option.product_size_id}`}>
                  {option.size_name}
                </label>
              </div>
            ))}

            <h4>Select a quantity</h4>
            <div className="quantity-editor">
              <input
                className="quantity-input"
                type="number"
                min={minimumQuantity}
                max={maximumQuantity}
                value={quantity}
                placeholder="Enter a quantity"
                onChange={handleQuantityLimit}
              ></input>
            </div>
            <div className="total-price">Estimated Price:{totalPrice}</div>

            {isEditMode && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <FormControl sx={{ m: 1, minWidth: 120 }}>
                  <Typography
                    id="demo-simple-select-label"
                    sx={{ mb: 2, fontWeight: "bold" }}
                  >
                    Order Status
                  </Typography>
                  <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={orderStatus}
                    label="Order Status"
                    onChange={(event) => setOrderStatus(event.target.value)}
                    sx={{ width: 200, mb: 2, alignSelf: "center" }}
                  >
                    {["Pending", "Paid", "Cancelled"].map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}

            <button
              className="close-modal-button"
              onClick={() => {
                const payload = {
                  product_name: productName,
                  product_size_id: selectedSizeId,
                  quantity: Number(quantity),
                  order_status: orderStatus,
                };

                isEditMode ? onSave(payload) : onPurchase(payload);
              }}
              disabled={!selectedSize || !quantity}
            >
              {isEditMode ? "Update Order" : "Purchase"}
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
export default ProductModal;
