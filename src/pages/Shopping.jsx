import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/solid"; // heroicons for icon

const fallbackImage =
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&q=80";

const products = [
  { id: 1, name: "Cricket Bat", price: 1500, category: "Cricket", image: "https://images.unsplash.com/photo-1505842465776-3d90f616310d?auto=format&fit=crop&w=400&q=80" },
  { id: 2, name: "Cricket Ball", price: 300, category: "Cricket", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=400&q=80" },
  { id: 3, name: "Badminton Racket", price: 1200, category: "Badminton", image: "https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?auto=format&fit=crop&w=400&q=80" },
  { id: 4, name: "Sports Shoes", price: 2500, category: "Footwear", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80" },
  { id: 5, name: "Gym Gloves", price: 499, category: "Accessories", image: "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=400&q=80" },
];

function Shopping() {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // Track quantities for each product
  const [quantities, setQuantities] = useState(
    products.reduce((acc, product) => ({ ...acc, [product.id]: 1 }), {})
  );

  const handleAddToCart = (product) => {
    addToCart({ ...product, qty: quantities[product.id] }); 
    navigate("/cart"); 
  };

  const handleQuantityChange = (productId, amount) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(1, prev[productId] + amount),
    }));
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-24 pb-12">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow hover:shadow-lg transition hover:bg-gray-50"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
          <span className="text-gray-800 font-medium">Back</span>
        </button>
      </div>

      {/* Page Title */}
      <h1 className="text-4xl font-bold text-center mb-10 text-gray-800">
        Premium Sports Store
      </h1>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
          >
            {/* Product Image */}
            <div className="w-full h-48 bg-gray-200">
              <img
                src={product.image}
                alt={product.name}
                onError={(e) => (e.target.src = fallbackImage)}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Info */}
            <div className="p-5">
              <span className="text-xs font-semibold text-blue-600 uppercase">
                {product.category}
              </span>
              <h2 className="mt-2 text-lg font-semibold text-gray-800">
                {product.name}
              </h2>
              <p className="text-gray-600 mt-1">₹{product.price}</p>

              {/* Quantity Selector */}
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => handleQuantityChange(product.id, -1)}
                  className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  -
                </button>
                <span className="mx-2 text-gray-800 font-medium">
                  {quantities[product.id]}
                </span>
                <button
                  onClick={() => handleQuantityChange(product.id, 1)}
                  className="px-3 py-1 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  +
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={() => handleAddToCart(product)}
                className="mt-4 w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-2.5 rounded-lg font-medium transition"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Shopping;
