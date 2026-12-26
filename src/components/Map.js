import React from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import markerIcon from "../images/icon-location.svg";
import { MapContainer, Marker, TileLayer } from "react-leaflet";

const Map = ({ coordinates }) => {
  const marker = new L.icon({
    iconUrl: markerIcon,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
  });
  return (
    <MapContainer
      key={`${coordinates.lat}-${coordinates.lng}`}
      center={[coordinates.lat, coordinates.lng]}
      zoom={18}
      className="w-full h-3/5 z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[coordinates.lat, coordinates.lng]} icon={marker} />
    </MapContainer>
  );
};

export default Map;
