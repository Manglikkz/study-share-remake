// lib/utils.js

// Subject labels mapping
export const subjectLabels = {
  b_arab: "B. Arab",
  nahwu: "Nahwu",
  shorof: "Shorof",
  tahfidz: "Tahfidz",
  aqidah: "Aqidah",
  fiqih: "Fiqih",
  hadits: "Hadits",
  adab_akhlaq: "Adab & Akhlaq",
  b_inggris: "B. Inggris",
  mtk: "Matematika",
  bootcamp: "Bootcamp",
};

// Format relative time
export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);

  const intervals = [
    { label: "tahun", seconds: 31536000 },
    { label: "bulan", seconds: 2592000 },
    { label: "minggu", seconds: 604800 },
    { label: "hari", seconds: 86400 },
    { label: "jam", seconds: 3600 },
    { label: "menit", seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label} lalu`;
    }
  }

  return "Baru saja";
}

// Format number (1000 -> 1K)
export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

// Generate visitor ID for guest likes
export function getVisitorId() {
  let id = localStorage.getItem("visitor_id");
  if (!id) {
    id =
      "v_" + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem("visitor_id", id);
  }
  return id;
}

// Parse JSON safely
export function safeJSON(str, fallback = null) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// API response helper for serverless functions
export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
  });
}

export function errorResponse(message, status = 400) {
  return jsonResponse({ error: message }, status);
}
