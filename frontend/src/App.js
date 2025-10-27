import React, { useState, useCallback } from "react";
import Header from "./components/Header.js";
import StopInput from "./components/StopInput.js";
import StopList from "./components/StopList.js";
import RouteMap from "./components/RouteMap.js";
import { optimizeRoute as optimizeRouteWithGemini } from "./services/GeminiService.js";

const App = () => {
  const [stops, setStops] = useState([]);
  const [optimizedRoute, setOptimizedRoute] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // const geocodeAddress = async (address) => {
  //   try {
  //     const res = await fetch(
  //       `http://localhost:5009/geocode?address=${encodeURIComponent(address)}`
  //     );
  //     const data = await res.json();
  //     console.log("📍 Geocode response:", data);
  
  //     const cop = data?.raw?.copResults?.[0] || data?.copResults?.[0] || {};
  
  //     const latitude = parseFloat(cop.latitude || data.lat); // fallback Hyderabad
  //     const longitude = parseFloat(cop.longitude || data.lng);
  
  //     return {
  //       latitude,
  //       longitude,
  //       name: cop.formattedAddress || data.address || address,
  //     };
  //   } catch (error) {
  //     console.error("❌ Geocoding failed:", error);
  //     throw error;
  //   }
  // };
  const geocodeAddress = async (address) => {
    try {
      const res = await fetch(
        `http://localhost:5009/geocode?address=${encodeURIComponent(address)}`
      );
      const data = await res.json();
      console.log("📍 Geocode response:", data);
  
      // Check if eloc exists
      let latitude, longitude, name;
  
      const cop = data?.raw?.copResults?.[0] || data?.copResults?.[0] || {};
  
      if (cop.latitude && cop.longitude) {
        // Directly use coordinates if present
        latitude = parseFloat(cop.latitude);
        longitude = parseFloat(cop.longitude);
        name = cop.formattedAddress || data.address || address;
      } else if (cop.eloc) {
        // Fetch coordinates using eloc
        const elocRes = await fetch(
          `https://apis.mappls.com/advancedmaps/v1/<YOUR_MAPPLS_KEY>/eloc?eloc=${cop.eloc}`
        );
        const elocData = await elocRes.json();
        const loc = elocData?.copResults?.[0];
        latitude = parseFloat(loc.latitude);
        longitude = parseFloat(loc.longitude);
        name = loc.formattedAddress || address;
      } else {
        throw new Error("No coordinates or eloc found");
      }
  
      return { latitude, longitude, name };
    } catch (error) {
      console.error("❌ Geocoding failed:", error);
      throw error;
    }
  };
  
  const addStop = useCallback(
    async (address) => {
      if (stops.length >= 20 || !address.trim()) return;
      try {
        const geo = await geocodeAddress(address.trim());
        const newStop = {
          id: Date.now().toString(),
          address: address.trim(),
          latitude: geo.latitude,
          longitude: geo.longitude,
          name: geo.name,
        };
        setStops((prev) => [...prev, newStop]);
        setOptimizedRoute(null);
      } catch (err) {
        console.error("Geocoding failed:", err);
        setError("Failed to find location for this address.");
      }
    },
    [stops.length]
  );

  const removeStop = useCallback((id) => {
    setStops((prev) => prev.filter((stop) => stop.id !== id));
    setOptimizedRoute(null);
  }, []);

  const reorderStops = useCallback((draggedStop, targetStop) => {
    setStops((prev) => {
      const draggedIndex = prev.findIndex((s) => s.id === draggedStop.id);
      const targetIndex = prev.findIndex((s) => s.id === targetStop.id);
      const newStops = [...prev];
      newStops.splice(draggedIndex, 1);
      newStops.splice(targetIndex, 0, draggedStop);
      return newStops;
    });
    setOptimizedRoute(null);
  }, []);

  const handleOptimizeRoute = useCallback(async () => {
    if (stops.length < 2) return;
    setIsLoading(true);
    setError(null);
    try {
      const orderedAddresses = await optimizeRouteWithGemini(stops);
      const newOptimizedRoute = orderedAddresses
        .map((addr) => stops.find((s) => s.address === addr))
        .filter((s) => !!s);

      if (newOptimizedRoute.length !== stops.length) {
        throw new Error("Optimization result did not match number of stops.");
      }

      setOptimizedRoute(newOptimizedRoute);
      setStops(newOptimizedRoute);
    } catch (e) {
      console.error(e);
      setError("Failed to optimize route.");
    } finally {
      setIsLoading(false);
    }
  }, [stops]);

  const displayedStops = optimizedRoute || stops;

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
            <StopInput onAddStop={addStop} stopCount={stops.length} />
            <StopList
              stops={stops}
              onRemoveStop={removeStop}
              onOptimize={handleOptimizeRoute}
              isLoading={isLoading}
              onReorder={reorderStops}
            />
            {error && (
              <p className="text-red-400 text-center text-sm">{error}</p>
            )}
          </div>
          <div>
            <RouteMap stops={displayedStops} isOptimized={!!optimizedRoute} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
