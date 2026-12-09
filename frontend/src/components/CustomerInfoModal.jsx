import { useState } from "react";
import { MdClose } from "react-icons/md";
import axios from "axios";
import { API_URL } from "../api";
import { ToastContainer, toast } from "react-toastify";

function CustomerInfoModal({
  openCustomerModal,
  setOpenCustomerModal,
  orderDetails,
  productId,
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerNumber, setCustomerNumber] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await axios.post(`${API_URL}/createOrder`, {
        customer_name: customerName.trim(),
        customer_number: customerNumber.trim(),
        product_id: Number(productId),
        quantity: Number(orderDetails.quantity),
      });
      setOpenCustomerModal(false);
      toast.success("Order Created Successfully");
    } catch (error) {
      console.error("Failed to create an order: ", error);
    }
  };
  return (
    <>
      {openCustomerModal && (
        <div className="customer-modal-backdrop">
          <div className="customer-modal">
            <MdClose
              className="close-icon"
              onClick={() => setOpenCustomerModal(false)}
            />
            <p>Customer Information</p>
            <form onSubmit={handleSubmit}>
              <label htmlFor="name">
                Name
                <input
                  value={customerName}
                  type="text"
                  id="name"
                  name="name"
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </label>

              <label htmlFor="number">
                Phone Number
                <input
                  value={customerNumber}
                  name="customer-number"
                  type="tel"
                  id="number"
                  onChange={(event) => setCustomerNumber(event.target.value)}
                />
              </label>

              <button type="submit" className="info-submit-btn">
                Submit
              </button>
              <ToastContainer />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
export default CustomerInfoModal;
