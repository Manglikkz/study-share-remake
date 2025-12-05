// src/js/main.js

import { auth } from "./auth.js";
import {
  createHeader,
  createBottomNav,
  createSearchModal,
} from "./components.js";
import { showToast, debounce } from "./utils.js";

class App {
  constructor() {
    this.init();
  }

  async init() {
    // Initialize auth
    await auth.init();

    // Setup layout
    this.setupLayout();

    // Setup event listeners
    this.setupEventListeners();
  }

  setupLayout() {
    const user = auth.getUser();
    const activePage = this.getActivePage();

    // Insert header
    const headerContainer = document.getElementById("header");
    if (headerContainer) {
      headerContainer.innerHTML = createHeader(user);
    }

    // Insert bottom nav (mobile)
    const bottomNavContainer = document.getElementById("bottom-nav");
    if (bottomNavContainer) {
      bottomNavContainer.innerHTML = createBottomNav(user, activePage);
    }

    // Insert search modal
    if (!document.getElementById("search-modal")) {
      document.body.insertAdjacentHTML("beforeend", createSearchModal());
    }
  }

  getActivePage() {
    const path = window.location.pathname;
    if (path === "/" || path === "/index.html") return "home";
    if (path.includes("/create")) return "create";
    if (path.includes("/my-notes")) return "my-notes";
    if (path.includes("/admin")) return "admin";
    return "";
  }

  setupEventListeners() {
    // User menu dropdown
    const userMenuBtn = document.getElementById("user-menu-btn");
    const userDropdown = document.getElementById("user-dropdown");

    if (userMenuBtn && userDropdown) {
      userMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle("hidden");
      });

      document.addEventListener("click", () => {
        userDropdown.classList.add("hidden");
      });
    }

    // Logout button
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        try {
          await auth.logout();
          showToast("Berhasil keluar", "success");
          window.location.href = "/";
        } catch (error) {
          showToast("Gagal keluar", "error");
        }
      });
    }

    // Mobile search
    const mobileSearchBtn = document.getElementById("mobile-search-btn");
    const searchModal = document.getElementById("search-modal");
    const searchModalContent = document.getElementById("search-modal-content");
    const closeSearchModal = document.getElementById("close-search-modal");
    const searchBackdrop = document.getElementById("search-modal-backdrop");

    if (mobileSearchBtn && searchModal) {
      const openSearch = () => {
        searchModal.classList.remove("hidden");
        requestAnimationFrame(() => {
          searchModalContent.classList.remove("-translate-y-full");
        });
        document.getElementById("mobile-search-input")?.focus();
      };

      const closeSearch = () => {
        searchModalContent.classList.add("-translate-y-full");
        setTimeout(() => searchModal.classList.add("hidden"), 300);
      };

      mobileSearchBtn.addEventListener("click", openSearch);
      closeSearchModal?.addEventListener("click", closeSearch);
      searchBackdrop?.addEventListener("click", closeSearch);
    }

    // Search functionality
    const headerSearch = document.getElementById("header-search");
    const mobileSearch = document.getElementById("mobile-search-input");

    const handleSearch = debounce((query) => {
      if (query.trim()) {
        window.location.href = `/?search=${encodeURIComponent(query.trim())}`;
      }
    }, 500);

    [headerSearch, mobileSearch].forEach((input) => {
      if (input) {
        input.addEventListener("keypress", (e) => {
          if (e.key === "Enter") {
            handleSearch(e.target.value);
          }
        });
      }
    });
  }
}

// Initialize app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  window.app = new App();
});

export { App };
