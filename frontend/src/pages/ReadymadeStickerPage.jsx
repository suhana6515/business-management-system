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
        const data = response.data.filter((prod) => prod.top_picks === false);
        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        res.status(500).json({ error: "Failed to fetch products" });
      }
    }
    fetchProduct();
    const interval = setInterval(fetchProduct, 3000);
    return () => clearInterval(interval);
  }, []);
  return (
    <>
      <div className="readymade-sticker-page">
        <h4>Discover more designs</h4>
        <div className="readymade-sticker-grid">
          {product.map((prod) => (
            <ProductCard
              key={prod.product_id}
              name={prod.product_name}
              image={`${API_URL}${prod.image_url}`}
              productId={prod.product_id}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export default ReadymadeStickerPage;
