import React, { useState } from "react";
import { PlusIcon } from "./icons/PlusIcon";

const StopInput = ({ onAddStop, stopCount }) => {
  const [address, setAddress] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (address.trim() && stopCount < 20) {
      onAddStop(address);
      setAddress("");
    }
  };

  const isDisabled = stopCount >= 20;

  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
      <form onSubmit={handleSubmit} className="flex space-x-2">
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={
            isDisabled
              ? "Maximum stops reached"
              : "Enter a new stop address..."
          }
          className="flex-grow bg-gray-800 text-white border border-gray-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-white focus:outline-none placeholder-gray-500"
          disabled={isDisabled}
        />
        <button
          type="submit"
          className="bg-white text-black font-bold px-4 py-2 rounded-md flex items-center justify-center transition-colors hover:bg-gray-200 disabled:bg-gray-600 disabled:cursor-not-allowed"
          disabled={isDisabled}
        >
          <PlusIcon />
          <span className="ml-2 hidden sm:inline">Add Stop</span>
        </button>
      </form>
      <p className="text-right text-sm text-gray-400 mt-2">
        {stopCount} / 20 stops
      </p>
    </div>
  );
};

export default StopInput;
