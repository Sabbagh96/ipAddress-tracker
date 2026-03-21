import React, { useState } from "react";
import iconImage from "../images/icon-arrow.svg";
const SearchBar = ({setIPAddress , fetchLocation}) => {
  const [IpAddress, setIpAddress] = useState("");
  const handleClick = () => {
    setIPAddress(IpAddress)
    fetchLocation(IpAddress)
  };
  return (
    <div className="h-2/5 min-w-full search-bar-container bg-cover flex flex-col gap-5 justify-center items-center">
      <h2 className="text-white font-bold items-center">IP Address Tracker</h2>
      <div className="lg:w-1/3 md:w-1/2 sm:w-1/2 flex justify-center items-center h-10">
        <input
          type="text"
          className="w-4/5 rounded-md border-input bg-background
    px-3 py-2 text-sm
    ring-offset-backgound focus-visible:outline-none first-letter:placeholder:text-muted-foreground "
          placeholder="Enter the IP Address here.."
          onChange={(e) => setIpAddress(e.target.value)}
        />
        <div
          className="bg-black w-14 h-full flex justify-center items-center rounded-md
    cursor-pointer"
          onClick={handleClick}
        >
          <img src={iconImage} alt="arrow-icon" className="px-3 py-2" />
        </div>
      </div>
    </div>
  );
};

export default SearchBar;
