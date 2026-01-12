import React from 'react';

const products = [
  {
    id: 1,
    name: "Cricket Bat",
    price: "₹1500",
    image: "https://images.unsplash.com/photo-1607478909783-d5ed0b37bb59?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 2,
    name: "Cricket Ball",
    price: "₹300",
    image: "https://images.unsplash.com/photo-1592295036184-8de3472171c3?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 3,
    name: "Badminton Racket",
    price: "₹1200",
    image: "https://images.unsplash.com/photo-1596320291343-2ebf7d3a2b23?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 4,
    name: "Sports Shoes",
    price: "₹2500",
    image: "https://images.unsplash.com/photo-1584438783995-56c66f6e0c3b?auto=format&fit=crop&w=400&q=80",
  },
];

function Shopping() {
  return (
    <div className="min-h-screen bg-gray-100 py-10">
      <h1 className="text-3xl font-bold text-center mb-8">Sports Store</h1>

      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition duration-300"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-40 object-cover rounded"
            />
            <h2 className="mt-4 font-semibold text-lg">{product.name}</h2>
            <p className="text-gray-600 mt-1">{product.price}</p>
            <button className="mt-3 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Shopping;
