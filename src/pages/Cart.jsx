import React from "react";
import { useCart } from "../context/CartContext";

function Cart() {
  const { cart, removeFromCart } = useCart();

  // Calculate total price
  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.qty,
    0
  );

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-xl bg-gray-50">
        <h2 className="mb-4">Your Cart is Empty 🛒</h2>
        <p className="text-gray-500">Add some products to see them here!</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-4 md:px-8">
      <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">
        Shopping Cart
      </h1>

      <div className="max-w-5xl mx-auto space-y-6">
        {cart.map((item) => (
          <div
            key={item.id}
            className="bg-white p-5 rounded-xl shadow-lg flex flex-col md:flex-row gap-4 md:gap-6 items-center hover:shadow-2xl transition-shadow duration-300"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-28 h-28 md:w-32 md:h-32 object-cover rounded-lg"
            />

            <div className="flex-1 flex flex-col md:flex-row md:justify-between items-start md:items-center w-full">
              <div>
                <h2 className="font-semibold text-lg md:text-xl text-gray-800">
                  {item.name}
                </h2>
                <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">
                  ₹{item.price} x {item.qty} = ₹{item.price * item.qty}
                </p>
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="mt-3 md:mt-0 bg-red-100 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-200 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        {/* Total & Checkout */}
        <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-center">
          <div className="text-xl font-semibold text-gray-800">
            Total: ₹{totalPrice}
          </div>
          <button className="mt-4 md:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
