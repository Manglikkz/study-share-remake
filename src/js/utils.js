// src/js/utils.js

// Subject labels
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

// All subjects array
export const subjects = Object.entries(subjectLabels).map(([value, label]) => ({
  value,
  label,
}));

// Time ago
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

// Format number
export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toString();
}

// Get visitor ID
export function getVisitorId() {
  let id = localStorage.getItem("visitor_id");
  if (!id) {
    id =
      "v_" + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem("visitor_id", id);
  }
  return id;
}

// Show toast notification
export function showToast(message, type = "info") {
  // Remove existing toast
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = `toast transform translate-y-full opacity-0`;

  const colors = {
    success: "bg-green-600",
    error: "bg-red-600",
    info: "bg-gray-900",
  };

  toast.innerHTML = `
    <div class="${
      colors[type] || colors.info
    } text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
      ${
        type === "success"
          ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>'
          : ""
      }
      ${
        type === "error"
          ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>'
          : ""
      }
      <span>${message}</span>
    </div>
  `;

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-full", "opacity-0");
  });

  // Remove after 3s
  setTimeout(() => {
    toast.classList.add("translate-y-full", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Debounce function
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Create element from HTML string
export function createElement(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstChild;
}

// Escape HTML
export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Get URL params
export function getUrlParams() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

// Update URL params without reload
export function updateUrlParams(params) {
  const url = new URL(window.location);
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
  });
  window.history.replaceState({}, "", url);
}
