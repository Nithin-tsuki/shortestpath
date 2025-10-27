import React from "react";

const Header = () => {
  return (
    <header className="py-6 border-b border-gray-800">
      <div className="container mx-auto px-4 md:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold text-center tracking-wider uppercase text-white">
          A T L A S
        </h1>
        <p className="text-center text-gray-400 mt-1">
          Your Delivery Route Optimizer
        </p>
      </div>
    </header>
  );
};

export default Header;
