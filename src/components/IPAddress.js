import { useCallback, useEffect, useState } from "react";
import React from "react";
import SearchBar from "./SearchBar";
import Stats from "./Stats";
import Map from "./Map";

const formatUtcOffset = (offset) => `UTC ${offset}`;

const isIpAddress = (value) => {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) return true;
  return value.includes(":") && /^[0-9a-fA-F:]+$/.test(value);
};

// A domain has no location of its own, so it is resolved to an A record first.
// Google's DNS-over-HTTPS endpoint answers CORS requests and needs no key.
async function resolveDomain(domain) {
  const name = domain.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  const response = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=A`
  );
  const data = await response.json();
  const answers = (data.Answer || []).filter((answer) => answer.type === 1);
  if (!answers.length) throw new Error(`No address found for ${name}`);
  return answers[0].data;
}

async function toLookupTarget(query) {
  const value = query.trim();
  if (!value) return "";
  return isIpAddress(value) ? value : resolveDomain(value);
}

async function lookupIpWhoIs(query) {
  const response = await fetch(`https://ipwho.is/${encodeURIComponent(query)}`);
  const data = await response.json();
  if (!data.success) throw new Error(data.message || "Lookup failed");
  return {
    ip: data.ip,
    region: data.region,
    country: data.country,
    utcOffset: data.timezone && data.timezone.utc,
    isp: (data.connection && (data.connection.isp || data.connection.org)) || "",
    lat: data.latitude,
    lng: data.longitude,
  };
}

async function lookupIpApiCo(query) {
  const path = query ? `${encodeURIComponent(query)}/json/` : "json/";
  const response = await fetch(`https://ipapi.co/${path}`);
  const data = await response.json();
  if (data.error) throw new Error(data.reason || "Lookup failed");
  const rawOffset = data.utc_offset || "";
  return {
    ip: data.ip,
    region: data.region,
    country: data.country_name,
    utcOffset: rawOffset.length === 5 ? `${rawOffset.slice(0, 3)}:${rawOffset.slice(3)}` : rawOffset,
    isp: data.org,
    lat: data.latitude,
    lng: data.longitude,
  };
}

async function lookupAddress(query) {
  const target = await toLookupTarget(query);
  try {
    return await lookupIpWhoIs(target);
  } catch (primaryError) {
    return lookupIpApiCo(target);
  }
}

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

  const fetchLocation = useCallback(async (ipAddress = "") => {
    setStatus("loading");
    try {
      const result = await lookupAddress(String(ipAddress).trim());
      setIPAddress(result.ip || "Unknown");
      setLocation([result.region, result.country].filter(Boolean).join(", ") || "Unknown");
      setTimezone(result.utcOffset ? formatUtcOffset(result.utcOffset) : "Unknown");
      setISP(result.isp || "Unknown");
      if (typeof result.lat === "number" && typeof result.lng === "number") {
        setCoordinates({ lat: result.lat, lng: result.lng });
      }
      setStatus("ready");
    } catch (error) {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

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
