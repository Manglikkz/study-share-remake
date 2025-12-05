// src/js/admin/layout.js

import { auth } from "../auth.js";
import { showToast } from "../utils.js";

export function createAdminLayout(activePage = "dashboard") {
  return `
    <!-- Admin Sidebar (Desktop) -->
    <aside class="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-gray-900">
      <!-- Logo -->
      <div class="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
        <div class="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
          </svg>
        </div>
        <div>
          <h1 class="font-bold text-white">Admin Panel</h1>
          <p class="text-xs text-gray-400">Catatan Sekolah</p>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <a href="/pages/admin/dashboard.html" class="admin-nav-item ${
          activePage === "dashboard" ? "active" : ""
        }">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
          </svg>
          Dashboard
        </a>
        
        <a href="/pages/admin/users.html" class="admin-nav-item ${
          activePage === "users" ? "active" : ""
        }">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
          </svg>
          Kelola Murid
        </a>
        
        <a href="/pages/admin/notes.html" class="admin-nav-item ${
          activePage === "notes" ? "active" : ""
        }">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          Kelola Catatan
        </a>

        <div class="pt-6 mt-6 border-t border-gray-800">
          <a href="/" class="admin-nav-item">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            Lihat Website
          </a>
        </div>
      </nav>

      <!-- User Info -->
      <div class="px-4 py-4 border-t border-gray-800">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center">
            <span class="text-white font-medium" id="admin-avatar">A</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate" id="admin-name">Administrator</p>
            <p class="text-xs text-gray-400">Admin</p>
          </div>
          <button id="admin-logout-btn" class="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800" title="Logout">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Mobile Header -->
    <header class="md:hidden fixed top-0 left-0 right-0 z-40 bg-gray-900 text-white">
      <div class="flex items-center justify-between px-4 h-14">
        <div class="flex items-center gap-3">
          <button id="mobile-menu-btn" class="p-2 -ml-2 rounded-lg hover:bg-gray-800">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <span class="font-bold">Admin Panel</span>
        </div>
        <button id="mobile-logout-btn" class="p-2 rounded-lg hover:bg-gray-800">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
        </button>
      </div>
    </header>

    <!-- Mobile Menu Overlay -->
    <div id="mobile-menu-overlay" class="md:hidden fixed inset-0 z-50 hidden">
      <div class="absolute inset-0 bg-black/50" id="mobile-menu-backdrop"></div>
      <aside class="absolute left-0 top-0 bottom-0 w-64 bg-gray-900 transform -translate-x-full transition-transform" id="mobile-menu-drawer">
        <!-- Same content as desktop sidebar -->
        <div class="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
          <div class="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
          <div>
            <h1 class="font-bold text-white">Admin Panel</h1>
            <p class="text-xs text-gray-400">Catatan Sekolah</p>
          </div>
        </div>

        <nav class="px-4 py-6 space-y-1">
          <a href="/pages/admin/dashboard.html" class="admin-nav-item ${
            activePage === "dashboard" ? "active" : ""
          }">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
            </svg>
            Dashboard
          </a>
          
          <a href="/pages/admin/users.html" class="admin-nav-item ${
            activePage === "users" ? "active" : ""
          }">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
            </svg>
            Kelola Murid
          </a>
          
          <a href="/pages/admin/notes.html" class="admin-nav-item ${
            activePage === "notes" ? "active" : ""
          }">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            Kelola Catatan
          </a>

          <div class="pt-6 mt-6 border-t border-gray-800">
            <a href="/" class="admin-nav-item">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
              </svg>
              Lihat Website
            </a>
          </div>
        </nav>
      </aside>
    </div>
  `;
}

export async function initAdminLayout() {
  const user = await auth.init();

  // Check if admin
  if (!user || user.role !== "admin") {
    showToast("Akses ditolak", "error");
    window.location.href = "/pages/login.html";
    return null;
  }

  // Update user info
  document.getElementById("admin-avatar").textContent =
    user.name?.charAt(0).toUpperCase() || "A";
  document.getElementById("admin-name").textContent = user.name;

  // Setup logout
  const logoutHandler = async () => {
    try {
      await auth.logout();
      showToast("Berhasil logout", "success");
      window.location.href = "/pages/login.html";
    } catch (error) {
      showToast("Gagal logout", "error");
    }
  };

  document
    .getElementById("admin-logout-btn")
    ?.addEventListener("click", logoutHandler);
  document
    .getElementById("mobile-logout-btn")
    ?.addEventListener("click", logoutHandler);

  // Mobile menu
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenuOverlay = document.getElementById("mobile-menu-overlay");
  const mobileMenuBackdrop = document.getElementById("mobile-menu-backdrop");
  const mobileMenuDrawer = document.getElementById("mobile-menu-drawer");

  const openMobileMenu = () => {
    mobileMenuOverlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      mobileMenuDrawer.classList.remove("-translate-x-full");
    });
  };

  const closeMobileMenu = () => {
    mobileMenuDrawer.classList.add("-translate-x-full");
    setTimeout(() => {
      mobileMenuOverlay.classList.add("hidden");
    }, 300);
  };

  mobileMenuBtn?.addEventListener("click", openMobileMenu);
  mobileMenuBackdrop?.addEventListener("click", closeMobileMenu);

  return user;
}
