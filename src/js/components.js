// src/js/components.js

import { subjectLabels, timeAgo, formatNumber, escapeHtml } from "./utils.js";

// Note Card Component
export function createNoteCard(note) {
  return `
    <a href="/pages/note.html?id=${note.id}" class="note-card block">
      <div class="relative">
        <img 
          src="${note.imageUrl}" 
          alt="${escapeHtml(note.title)}"
          class="note-card-image"
          loading="lazy"
          onerror="this.src='https://placehold.co/400x300/e2e8f0/64748b?text=No+Image'"
        >
        <span class="absolute top-2 left-2 subject-pill">
          ${subjectLabels[note.subject] || note.subject}
        </span>
      </div>
      <div class="p-4">
        <h3 class="font-semibold text-gray-900 line-clamp-2 mb-2">
          ${escapeHtml(note.title)}
        </h3>
        <div class="flex items-center gap-2 text-sm text-gray-500 mb-3">
          <div class="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
            <span class="text-xs font-medium text-primary-600">
              ${note.author?.name?.charAt(0).toUpperCase() || "?"}
            </span>
          </div>
          <span class="truncate">${escapeHtml(
            note.author?.name || "Anonim"
          )}</span>
          <span class="text-gray-300">•</span>
          <span>${timeAgo(note.createdAt)}</span>
        </div>
        <div class="flex items-center gap-4 text-sm text-gray-500">
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
            </svg>
            ${formatNumber(note.likesCount)}
          </span>
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
            ${formatNumber(note.commentsCount)}
          </span>
        </div>
      </div>
    </a>
  `;
}

// Note Card Skeleton
export function createNoteCardSkeleton() {
  return `
    <div class="card">
      <div class="skeleton aspect-[4/3]"></div>
      <div class="p-4 space-y-3">
        <div class="skeleton h-5 w-3/4 rounded"></div>
        <div class="skeleton h-4 w-1/2 rounded"></div>
        <div class="flex gap-4">
          <div class="skeleton h-4 w-12 rounded"></div>
          <div class="skeleton h-4 w-12 rounded"></div>
        </div>
      </div>
    </div>
  `;
}

// src/js/components.js - Update createHeader function

export function createHeader(user) {
  const isLoggedIn = !!user;
  const isAdmin = user?.role === 'admin';

  return `
    <header class="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <!-- Logo -->
        <a href="/" class="flex items-center gap-2">
          <div class="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
          <span class="font-bold text-gray-900 hidden sm:block">Catatan Sekolah</span>
        </a>

        <!-- Search (Desktop) -->
        <div class="hidden md:block flex-1 max-w-md mx-8">
          <div class="relative">
            <input 
              type="search" 
              id="header-search"
              placeholder="Cari catatan..."
              class="w-full pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
            >
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          ${isLoggedIn ? `
            ${isAdmin ? `
              <a href="/pages/admin/dashboard.html" class="btn-ghost text-sm hidden sm:flex">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
                Dashboard
              </a>
            ` : `
              <a href="/pages/create.html" class="btn-primary text-sm">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
                <span class="hidden sm:inline">Upload</span>
              </a>
            `}
            
            <!-- User Menu -->
            <div class="relative" id="user-menu">
              <button class="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors" id="user-menu-btn">
                <div class="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <span class="text-sm font-medium text-primary-600">
                    ${user.name?.charAt(0).toUpperCase() || '?'}
                  </span>
                </div>
                <svg class="w-4 h-4 text-gray-400 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
              
              <!-- Dropdown -->
              <div class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 hidden" id="user-dropdown">
                <div class="px-4 py-2 border-b border-gray-100">
                  <p class="font-medium text-gray-900 truncate">${user.name || 'User'}</p>
                  <p class="text-sm text-gray-500 truncate">@${user.username || ''}</p>
                </div>
                <a href="/pages/my-notes.html" class="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                  Catatan Saya
                </a>
                ${isAdmin ? `
                  <a href="/pages/admin/dashboard.html" class="block px-4 py-2 text-gray-700 hover:bg-gray-50 sm:hidden">
                    Dashboard Admin
                  </a>
                ` : ''}
                <button id="logout-btn" class="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50">
                  Keluar
                </button>
              </div>
            </div>
          ` : `
            <a href="/pages/login.html" class="btn-secondary text-sm">Masuk</a>
            <a href="/pages/register.html" class="btn-primary text-sm hidden sm:flex">Daftar</a>
          `}
        </div>
      </div>
    </header>
  `;
}

// Mobile Bottom Nav
export function createBottomNav(user, activePage = "home") {
  const isLoggedIn = !!user;
  const isAdmin = user?.role === "admin";

  return `
    <nav class="bottom-nav safe-bottom">
      <div class="flex justify-around items-center">
        <a href="/" class="bottom-nav-item ${
          activePage === "home" ? "active" : ""
        }">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
          </svg>
          <span class="text-xs">Beranda</span>
        </a>
        
        <button id="mobile-search-btn" class="bottom-nav-item">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <span class="text-xs">Cari</span>
        </button>

        ${
          isLoggedIn
            ? `
          ${
            isAdmin
              ? `
            <a href="/pages/admin/dashboard.html" class="bottom-nav-item ${
              activePage === "admin" ? "active" : ""
            }">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
              <span class="text-xs">Admin</span>
            </a>
          `
              : `
            <a href="/pages/create.html" class="bottom-nav-item ${
              activePage === "create" ? "active" : ""
            }">
              <div class="w-12 h-12 -mt-6 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/30">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
              </div>
              <span class="text-xs mt-1">Upload</span>
            </a>
          `
          }
          
          <a href="/pages/my-notes.html" class="bottom-nav-item ${
            activePage === "my-notes" ? "active" : ""
          }">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            <span class="text-xs">Catatan</span>
          </a>

          <a href="/pages/my-notes.html" class="bottom-nav-item ${
            activePage === "profile" ? "active" : ""
          }">
            <div class="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
              <span class="text-xs font-medium text-primary-600">
                ${user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <span class="text-xs">Profil</span>
          </a>
        `
            : `
          <a href="/pages/login.html" class="bottom-nav-item">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
            </svg>
            <span class="text-xs">Masuk</span>
          </a>
          
          <a href="/pages/register.html" class="bottom-nav-item">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
            </svg>
            <span class="text-xs">Daftar</span>
          </a>
        `
        }
      </div>
    </nav>
  `;
}

// Mobile Search Modal
export function createSearchModal() {
  return `
    <div id="search-modal" class="fixed inset-0 z-50 hidden">
      <div class="absolute inset-0 bg-black/50" id="search-modal-backdrop"></div>
      <div class="absolute inset-x-0 top-0 bg-white p-4 transform -translate-y-full transition-transform" id="search-modal-content">
        <div class="flex items-center gap-3">
          <div class="flex-1 relative">
            <input 
              type="search" 
              id="mobile-search-input"
              placeholder="Cari catatan..."
              class="input pl-10"
              autofocus
            >
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <button id="close-search-modal" class="btn-ghost">Batal</button>
        </div>
      </div>
    </div>
  `;
}
