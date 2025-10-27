// import { GoogleGenerativeAI } from "@google/generative-ai";

// const apiKey = import.meta.env.REACT_APP_GEMINI_API_KEY;

// if (!apiKey) {
//   throw new Error("❌ REACT_APP_GEMINI_API_KEY is not set in .env");
// }

// const genAI = new GoogleGenerativeAI(apiKey);

// export const optimizeRoute = async (stops) => {
//   if (!stops || stops.length < 2) {
//     return stops.map((s) => s.address);
//   }

//   const addresses = stops.map((s) => s.address);

//   const prompt = `
//     You are a route optimization expert for delivery drivers.
//     Given a list of addresses, return the most efficient order for visiting them.
//     Always include all original addresses — do not add, remove, or change any.
//     The output must be valid JSON like this:
//     { "optimized_route": ["Address 1", "Address 2", ...] }

//     Input:
//     ${JSON.stringify(addresses, null, 2)}
//   `;

//   try {
//     const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
//     const result = await model.generateContent(prompt);
//     const text = result.response.text().trim();

//     // Remove markdown if any
//     const clean = text.replace(/^```json\s*|\s*```$/g, "");
//     const parsed = JSON.parse(clean);

//     if (parsed && Array.isArray(parsed.optimized_route)) {
//       if (parsed.optimized_route.length !== addresses.length) {
//         throw new Error("AI returned a mismatched number of stops");
//       }
//       return parsed.optimized_route;
//     } else {
//       throw new Error("Invalid response format from Gemini");
//     }
//   } catch (err) {
//     console.error("❌ Error optimizing route:", err);
//     throw new Error("Failed to get optimized route. Try again later.");
//   }
// };
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.REACT_APP_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("❌ REACT_APP_GEMINI_API_KEY not set in .env");
}

const genAI = new GoogleGenerativeAI(apiKey);

export const optimizeRoute = async (stops) => {
  if (stops.length < 2) return stops.map((s) => s.address);

  const addresses = stops.map((s) => s.address);
  const prompt = `
    You are a route optimization expert.
    Input addresses: ${JSON.stringify(addresses)}
    Return a JSON object with key "optimized_route" as an array of addresses in optimal order.
  `;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const cleaned = text.replace(/^```json|```$/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return parsed.optimized_route || addresses;
  } catch (err) {
    console.error("⚠️ Gemini optimization error:", err);
    throw new Error("Failed to optimize route");
  }
};
