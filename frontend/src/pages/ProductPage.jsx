import ProductCard from "../components/ProductCard";
import axios from "axios";
import { useState, useEffect } from "react";
import { API_URL } from "../api";
import DataSkeleton from "../components/DataSkeleton";

function ProductPage() {
  const [product, setProduct] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      setIsLoading(true);
      try {
        const response = await axios.get(`${API_URL}/products`);
        setProduct(response.data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProduct();
  }, []);

  return (
    <div className="main-page">
      <h4>CRAFTED WITH GRATITUDE</h4>
      <h3>BROWSE STICKER CATEGORIES</h3>

      <div className="product-container">
        <h4>POPULAR STICKERS</h4>
        <div className="product-grid">
          {isLoading ? (
            <DataSkeleton variant="product-card" cardCount={5} />
          ) : (
            product
              .filter((prod) => prod.top_picks === true)
              .map((prod) => (
                <ProductCard
                  key={prod.product_id}
                  image={`${API_URL}${prod.image_url}`}
                  name={prod.product_name}
                  productId={prod.product_id}
                  quantity={prod.product_quantity?.quantity ?? 0}
                />
              ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
