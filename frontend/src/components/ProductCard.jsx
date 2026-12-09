import { useState } from "react";
import ProductModal from "../components/ProductModal";
import CustomerInfoModal from "./CustomerInfoModal";

function ProductCard({ image, name }) {
  const [openModal, setOpenModal] = useState(false);
  const [openCustomerModal, setOpenCustomerModal] = useState(false);

  const handlePurchaseClick = () => {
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
          />
        )}
      </div>
    </>
  );
}
export default ProductCard;
