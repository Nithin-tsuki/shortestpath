// import React, { useEffect } from "react";

// const RouteMap = ({ stops, isOptimized }) => {
//   const apiKey = process.env.REACT_APP_MAPPLS_API_KEY;
//   useEffect(() => {
//     let mapObject;

//     const loadSDK = async () => {
//       if (window.mappls) {
//         initMap();
//         return;
//       }

//       const existingScript = document.querySelector("#mappls-sdk");
//       if (!existingScript) {
//         const script = document.createElement("script");
//         script.id = "mappls-sdk";
//         script.src = `https://apis.mappls.com/advancedmaps/v1/${apiKey}/map_sdk?layer=vector&v=3.0`;
//         script.async = true;
//         script.onload = () => {
//           console.log("✅ Mappls SDK loaded");
//           setTimeout(() => initMap(), 300);
//         };
//         script.onerror = () => console.error("❌ Failed to load Mappls SDK");
//         document.body.appendChild(script);
//       } else {
//         const interval = setInterval(() => {
//           if (window.mappls) {
//             clearInterval(interval);
//             initMap();
//           }
//         }, 300);
//       }
//     };

//     const initMap = () => {
//       if (!window.mappls) {
//         console.error("❌ Mappls SDK not ready");
//         return;
//       }

//       try {
//         mapObject = new window.mappls.Map("map", {
//           center: [28.61, 77.23], // Default: Delhi
//           zoom: 5,
//         });

//         console.log("🗺️ Map initialized successfully");

//         const geocodeAddress = async (address) => {
//           try {
//             const res = await fetch(
//               `http://localhost:5009/geocode?address=${encodeURIComponent(address)}`
//             );
//             const data = await res.json();

//             if (data.lat && data.lng) {
//               return { lat: data.lat, lng: data.lng };
//             } else {
//               console.warn("⚠️ No coordinates found for:", address);
//               return null;
//             }
//           } catch (error) {
//             console.error("❌ Geocoding failed:", error);
//             return null;
//           }
//         };

//         (async () => {
//           for (const stop of stops) {
//             const coords =
//               stop.latitude && stop.longitude
//                 ? { lat: stop.latitude, lng: stop.longitude }
//                 : await geocodeAddress(stop.address);

//             if (coords) {
//               new window.mappls.Marker({
//                 map: mapObject,
//                 position: coords,
//                 fitbounds: true,
//                 popupHtml: `<b>${stop.address}</b>`,
//               });
//             }
//           }
//         })();
//       } catch (err) {
//         console.error("❌ Map initialization failed:", err);
//       }
//     };

//     loadSDK();

//     return () => {
//       if (mapObject) mapObject.remove();
//     };
//   }, [stops]);

//   return (
//     <div className="w-full h-[500px] bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
//       <div id="map" className="w-full h-full" />
//     </div>
//   );
// };

// export default RouteMap;

import React, { useEffect } from "react";

const RouteMap = ({ stops, isOptimized }) => {
  const apiKey = process.env.REACT_APP_MAPPLS_API_KEY;

  useEffect(() => {
    let mapObject;

    const loadSDK = async () => {
      if (window.mappls) {
        initMap();
        return;
      }

      const existingScript = document.querySelector("#mappls-sdk");
      if (!existingScript) {
        const script = document.createElement("script");
        script.id = "mappls-sdk";
        script.src = `https://apis.mappls.com/advancedmaps/v1/${apiKey}/map_sdk?layer=vector&v=3.0`;
        script.async = true;
        script.onload = () => {
          console.log("✅ Mappls SDK loaded");
          setTimeout(() => initMap(), 300);
        };
        script.onerror = () => console.error("❌ Failed to load Mappls SDK");
        document.body.appendChild(script);
      } else {
        const interval = setInterval(() => {
          if (window.mappls) {
            clearInterval(interval);
            initMap();
          }
        }, 300);
      }
    };

    const initMap = () => {
      if (!window.mappls) {
        console.error("❌ Mappls SDK not ready");
        return;
      }

      // ✅ Filter only valid coordinates
      const validStops = (stops || []).filter(
        (s) =>
          s &&
          typeof s.latitude === "number" &&
          typeof s.longitude === "number" &&
          !isNaN(s.latitude) &&
          !isNaN(s.longitude)
      );

      if (validStops.length === 0) {
        console.warn("⚠️ No valid stops to display on map");
        return;
      }

      try {
        // ✅ Center the map around the first valid stop
        const first = validStops[0];
        mapObject = new window.mappls.Map("map", {
          center: [first.latitude, first.longitude],
          zoom: 6,
        });

        console.log("🗺️ Map initialized successfully");

        // ✅ Plot markers for each valid stop
        validStops.forEach((stop) => {
          try {
            new window.mappls.Marker({
              map: mapObject,
              position: { lat: stop.latitude, lng: stop.longitude },
              fitbounds: true,
              popupHtml: `<b>${stop.address}</b>`,
            });
          } catch (markerErr) {
            console.warn("⚠️ Failed to create marker for", stop.address);
          }
        });

        console.log(`📍 ${validStops.length} markers plotted`);
      } catch (err) {
        console.error("❌ Map initialization failed:", err);
      }
    };

    loadSDK();

    return () => {
      if (mapObject && mapObject.remove) mapObject.remove();
    };
  }, [stops]);

  // ✅ Show fallback if no stops
  if (!stops || stops.length === 0) {
    return (
      <div className="w-full h-[500px] bg-gray-800 rounded-lg flex items-center justify-center">
        <p className="text-gray-400">Add some stops to view the map</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[500px] bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <div id="map" className="w-full h-full" />
    </div>
  );
};

export default RouteMap;
