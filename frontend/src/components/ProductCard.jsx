import { useState } from "react";
import ProductModal from "../components/ProductModal";
import CustomerInfoModal from "./CustomerInfoModal";

function ProductCard({ image, name, productId }) {
  const [openModal, setOpenModal] = useState(false);
  const [openCustomerModal, setOpenCustomerModal] = useState(false);
  const [orderDetails, setOrderDetails] = useState({});

  const handlePurchaseClick = (details) => {
    setOrderDetails(details);
    setOpenModal(false);
    setOpenCustomerModal(true);
  };
  return (
    <>
      <div className="product-card">
        <img src={image} alt="Floral Stickers" />
        <h4>{name}</h4>
        <ProductModal
          openModal={openModal}
          setOpenModal={setOpenModal}
          onPurchase={handlePurchaseClick}
        />
        {openCustomerModal && (
          <CustomerInfoModal
            openCustomerModal={openCustomerModal}
            setOpenCustomerModal={setOpenCustomerModal}
            productId={productId}
            orderDetails={orderDetails}
          />
        )}
      </div>
    </>
  );
}
export default ProductCard;
