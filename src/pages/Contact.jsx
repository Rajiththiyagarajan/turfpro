import React from "react";

function Contact() {
  return (
    <div className="min-h-screen bg-gray-50 pt-[50px]" >
      
      {/* ===== Header ===== */}
<div className="text-center mb-12 mt-[50px] px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
          Contact Us
        </h1>
        <p className="mt-4 text-gray-600 max-w-xl mx-auto">
          Have questions about turf availability, bookings, or partnerships?
          Reach out to us anytime.
        </p>
      </div>

      {/* ===== Main Section ===== */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 px-4 pb-16">
        
        {/* ===== Contact Info ===== */}
        <div className="space-y-6">
          
          <div className="bg-white rounded-2xl shadow-md p-6 flex gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-xl text-xl">
              📍
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Our Location
              </h3>
              <p className="text-gray-600">
                Nagercoil, Tamil Nadu, India
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 flex gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-xl text-xl">
              📞
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Phone Number
              </h3>
              <p className="text-gray-600">
                +91 98765 43210
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 flex gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-xl text-xl">
              ✉️
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Email Address
              </h3>
              <p className="text-gray-600">
                support@turfbooking.com
              </p>
            </div>
          </div>
        </div>

        {/* ===== Contact Form ===== */}
        <div className="bg-white rounded-2xl shadow-md p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Send Us a Message
          </h2>

          <form className="space-y-5">
            <div>
              <label className="block text-gray-700 mb-1">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                placeholder="Your email"
                className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Message</label>
              <textarea
                rows="4"
                placeholder="Write your message..."
                className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition"
            >
              Send Message
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

export default Contact;
