const express = require("express");
const axios = require("axios");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5009;
const MAPPLS_CLIENT_ID = process.env.MAPPLS_CLIENT_ID;
const MAPPLS_CLIENT_SECRET = process.env.MAPPLS_CLIENT_SECRET;

let accessToken = null;

// 🔐 Generate and store token
async function getAccessToken() {
  try {
    const response = await axios.post(
      "https://outpost.mappls.com/api/security/oauth/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: MAPPLS_CLIENT_ID,
        client_secret: MAPPLS_CLIENT_SECRET,
      })
    );
    accessToken = response.data.access_token;
    console.log("✅ Access token generated successfully!");
    return accessToken;
  } catch (error) {
    console.error("❌ Failed to get access token:", error.response?.data || error.message);
    return null;
  }
}

// 🌍 Geocode endpoint
// app.get("/geocode", async (req, res) => {
//   const { address } = req.query;
//   if (!address) return res.status(400).json({ error: "Missing address parameter" });

//   try {
//     // Ensure we have a token
//     if (!accessToken) await getAccessToken();

//     const response = await axios.get("https://atlas.mappls.com/api/places/geocode", {
//       params: { address },
//       headers: { Authorization: `Bearer ${accessToken}` },
//     });

//     const data = response.data;

//     if (data?.copResults?.length > 0) {
//       const loc = data.copResults[0];
//       return res.json({
//         lat: parseFloat(loc.latitude),
//         lng: parseFloat(loc.longitude),
//         address: loc.formattedAddress,
//       });
//     }

//     return res.status(404).json({ error: "No results found", raw: data });
//   } catch (error) {
//     console.error("❌ Geocode failed:", error.response?.data || error.message);

//     // If token expired, retry once
//     if (error.response?.status === 401) {
//       console.log("🔁 Retrying with new token...");
//       accessToken = null;
//       await getAccessToken();
//       return res.redirect(req.originalUrl);
//     }

//     res.status(500).json({
//       error: "Geocode failed",
//       details: error.response?.data || error.message,
//     });
//   }
// });
app.get("/geocode", async (req, res) => {
  const address = req.query.address;
  if (!address) return res.status(400).json({ error: "Address is required" });

  try {
    // Step 1️⃣: Call Mappls Geocode API
    const geocodeResponse = await axios.get(
      `https://apis.mappls.com/advancedmaps/v1/${process.env.MAPPLS_API_KEY}/geo_code`,
      { params: { address } }
    );

    const data = geocodeResponse.data;
    const cop = data?.copResults?.[0] || data?.raw?.copResults?.[0] || {};

    // Step 2️⃣: If coordinates exist, return them directly
    if (cop.latitude && cop.longitude) {
      return res.json({
        latitude: parseFloat(cop.latitude),
        longitude: parseFloat(cop.longitude),
        address: cop.formattedAddress || address,
      });
    }

    // Step 3️⃣: If only eloc is present, fetch coordinates using eloc API
    if (cop.eloc) {
      const elocResponse = await axios.get(
        `https://apis.mappls.com/advancedmaps/v1/${process.env.MAPPLS_API_KEY}/eloc`,
        { params: { eloc: cop.eloc } }
      );

      const elocData = elocResponse.data;
      const loc = elocData?.copResults?.[0];

      if (loc?.latitude && loc?.longitude) {
        return res.json({
          latitude: parseFloat(loc.latitude),
          longitude: parseFloat(loc.longitude),
          address: loc.formattedAddress || address,
        });
      }
    }

    // Step 4️⃣: If nothing found, fallback
    return res.status(404).json({
      error: "No results found",
      raw: data,
    });
  } catch (err) {
    console.error("❌ Geocode failed:", err.response?.data || err.message);
    res.status(500).json({
      error: "Geocode failed",
      details: err.response?.data || err.message,
    });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
