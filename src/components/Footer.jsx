import React from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">PlaySpots</h3>
            <p className="text-gray-400">
              Your premium platform for booking sports venues and connecting
              with partners. Experience smooth booking and unmatched
              convenience.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="hover:text-white transition">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" className="hover:text-white transition">
                  About
                </a>
              </li>
              <li>
                <a
                  href="/partnership-form"
                  className="hover:text-white transition"
                >
                  Partner With Us
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-white transition">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">Contact</h3>
            {/* <p>
              Email:{" "}
              <a
                href="mailto:contact@zetamindtechnologies.com"
                className="hover:text-white transition"
              >
                contact@zetamindtechnologies.com
              </a>
            </p> */}
            <p>
              Phone:{" "}
              <a
                href="tel:+91-8754143186"
                className="hover:text-white transition"
              >
                +91-8754143186
              </a>
            </p>
            <p>Address: Nagercoil, Tamil Nadu, India</p>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/BitToBytess?mibextid=wwXIfr&rdid=bSa8evIddDzAkZxk&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F16wgUz2Ukx%2F%3Fmibextid%3DwwXIfr#"
                className="hover:text-white transition"
              >
                <FaFacebookF />
              </a>

              <a
                href="https://www.instagram.com/zetamind_technologies/"
                className="hover:text-white transition"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.linkedin.com/company/107557208/admin/dashboard/"
                className="hover:text-white transition"
              >
                <FaLinkedinIn />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} PlaySpots. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
