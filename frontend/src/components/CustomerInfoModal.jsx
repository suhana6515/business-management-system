import { MdClose } from "react-icons/md";

function CustomerInfoModal({ openCustomerModal, setOpenCustomerModal }) {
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
            <form>
              <label htmlFor="name">
                Name
                <input type="text" id="name" name="name" />
              </label>

              <label htmlFor="number">
                Phone Number
                <input name="customer-number" type="tel" id="number" />
              </label>

              <button type="submit" className="info-submit-btn">
                Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
export default CustomerInfoModal;
