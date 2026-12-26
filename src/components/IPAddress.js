import { useEffect, useState } from "react";
import React from "react";
import SearchBar from "./SearchBar";
import Stats from "./Stats";
import Map from "./Map";

const formatUtcOffset = (offset) => `UTC ${offset}`;

const IpAddress = () => {
  const [IPAddress, setIPAddress] = useState("");
  const [location, setLocation] = useState("");
  const [timezone, setTimezone] = useState("");
  const [ISP, setISP] = useState("");
  const [coordinates, setCoordinates] = useState({
    lat: 27.5035,
    lng: 77.67215,
  });
  const [status, setStatus] = useState("loading");

  const applyResult = ({ ip, region, country, utcOffset, isp, lat, lng }) => {
    setIPAddress(ip || "Unknown");
    setLocation([region, country].filter(Boolean).join(", ") || "Unknown");
    setTimezone(utcOffset ? formatUtcOffset(utcOffset) : "Unknown");
    setISP(isp || "Unknown");
    if (typeof lat === "number" && typeof lng === "number") {
      setCoordinates({ lat, lng });
    }
    setStatus("ready");
  };

  const lookupIpWhoIs = async (query) => {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(query)}`);
    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Lookup failed");
    applyResult({
      ip: data.ip,
      region: data.region,
      country: data.country,
      utcOffset: data.timezone && data.timezone.utc,
      isp: (data.connection && (data.connection.isp || data.connection.org)) || "",
      lat: data.latitude,
      lng: data.longitude,
    });
  };

  const lookupIpApiCo = async (query) => {
    const path = query ? `${encodeURIComponent(query)}/json/` : "json/";
    const response = await fetch(`https://ipapi.co/${path}`);
    const data = await response.json();
    if (data.error) throw new Error(data.reason || "Lookup failed");
    const rawOffset = data.utc_offset || "";
    const utcOffset =
      rawOffset.length === 5 ? `${rawOffset.slice(0, 3)}:${rawOffset.slice(3)}` : rawOffset;
    applyResult({
      ip: data.ip,
      region: data.region,
      country: data.country_name,
      utcOffset,
      isp: data.org,
      lat: data.latitude,
      lng: data.longitude,
    });
  };

  const fetchLocation = async (ipAddress = "") => {
    const query = String(ipAddress).trim();
    setStatus("loading");
    try {
      await lookupIpWhoIs(query);
    } catch (primaryError) {
      try {
        await lookupIpApiCo(query);
      } catch (fallbackError) {
        setStatus("error");
      }
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  return (
    <div className="flex flex-col h-screen relative">
      <SearchBar onSearch={fetchLocation} isBusy={status === "loading"} />
      {status === "error" && (
        <p className="absolute top-40 left-10 md:left-40 z-20 rounded-md bg-white px-3 py-2 text-sm text-red-600 shadow">
          Could not look up that address. Check it and try again.
        </p>
      )}
      <Stats ipAddress={IPAddress} timezone={timezone} location={location} isp={ISP} />
      <Map coordinates={coordinates} />
    </div>
  );
};

export default IpAddress;
