import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import axios from "axios";
import { API_URL } from "../api";

function ReadymadeStickerPage() {
  const [product, setProduct] = useState([]);

  useEffect(() => {
    async function fetchProduct(_req, res) {
      try {
        const response = await axios.get(`${API_URL}/products`);
        const data = response.data;
        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        res.status(500).json({ error: "Failed to fetch products" });
      }
    }
    fetchProduct();
  }, []);
  return (
    <>
      <div className="readymade-sticker-page">
        <h4>Discover more designs</h4>
        <div className="readymade-sticker-grid">
          {product.map((prod) => (
            <ProductCard key={prod.id} name={prod.name} image={prod.image} />
          ))}
        </div>
      </div>
    </>
  );
}

export default ReadymadeStickerPage;
