import React, { useState } from "react";
import iconImage from "../images/icon-arrow.svg";

const SearchBar = ({ onSearch, isBusy }) => {
  const [ipAddress, setIpAddress] = useState("");

  const handleSearch = () => {
    onSearch(ipAddress);
  };

  return (
    <div className="h-2/5 min-w-full search-bar-container bg-cover flex flex-col gap-5 justify-center items-center">
      <h2 className="text-white font-bold items-center">IP Address Tracker</h2>
      <div className="lg:w-1/3 md:w-1/2 sm:w-1/2 flex justify-center items-center h-10">
        <input
          type="text"
          value={ipAddress}
          onChange={(e) => setIpAddress(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          className="w-4/5 rounded-md border-input bg-background
    px-3 py-2 text-sm
    ring-offset-backgound focus-visible:outline-none first-letter:placeholder:text-muted-foreground "
          placeholder="Enter the IP Address here.."
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={isBusy}
          aria-label="Search IP address"
          className="bg-black w-14 h-full flex justify-center items-center rounded-md
    cursor-pointer disabled:opacity-60"
        >
          <img src={iconImage} alt="arrow-icon" className="px-3 py-2" />
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
