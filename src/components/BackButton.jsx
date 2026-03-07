// src/components/BackButton.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/solid"; // Make sure you installed Heroicons
// >Sanviswa4
const BackButton = ({ text = "Back", goTo = null }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (goTo) {
      navigate(goTo); // navigate to specific route
    } else {
      navigate(-1); // go back if no route
    }
  };

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow hover:shadow-lg transition hover:bg-gray-50"
    >
      <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
      <span className="text-gray-800 font-medium">{text}</span>
    </button>
  );
};

export default BackButton;
