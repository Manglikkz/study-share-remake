// src/js/admin/notes.js

import { api } from "../../js/api.js";
import { createAdminLayout, initAdminLayout } from "../../js/admin/layout.js";
import {
  subjectLabels,
  timeAgo,
  formatNumber,
  escapeHtml,
  showToast,
  debounce,
} from "../../js/utils.js";

class AdminNotes {
  constructor() {
    this.notes = [];
    this.page = 1;
    this.totalPages = 1;
    this.total = 0;
    this.subject = "";
    this.deleteNoteId = null;

    this.init();
  }

  async init() {
    // Inject layout
    document.getElementById("admin-layout").innerHTML =
      createAdminLayout("notes");

    // Initialize layout
    const user = await initAdminLayout();
    if (!user) return;

    // Load notes
    await this.loadNotes();

    // Setup events
    this.setupEventListeners();
  }

  async loadNotes() {
    try {
      const params = { page: this.page, limit: 20 };
      if (this.subject) params.subject = this.subject;

      const data = await api.getAdminNotes(params);

      this.notes = data.notes;
      this.total = data.pagination.total;
      this.totalPages = data.pagination.totalPages;

      document.getElementById("total-notes").textContent = this.total;

      this.renderTable();
      this.renderCards();
      this.updatePagination();
    } catch (error) {
      console.error("Failed to load notes:", error);
      document.getElementById("notes-table").innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-8 text-red-500">
            Gagal memuat data
          </td>
        </tr>
      `;
    }
  }

  renderTable() {
    const tbody = document.getElementById("notes-table");

    if (this.notes.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-8 text-gray-500">
            Tidak ada catatan ditemukan
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.notes
      .map(
        (note) => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <img 
              src="${note.imageUrl}" 
              alt=""
              class="w-12 h-12 rounded-lg object-cover bg-gray-100 cursor-pointer hover:opacity-80 transition-opacity preview-image"
              data-src="${note.imageUrl}"
            >
            <div class="min-w-0">
              <a href="/pages/note.html?id=${
                note.id
              }" class="font-medium text-gray-900 hover:text-primary-600 line-clamp-1" target="_blank">
                ${escapeHtml(note.title)}
              </a>
            </div>
          </div>
        </td>
        <td>
          <span class="badge-primary">${
            subjectLabels[note.subject] || note.subject
          }</span>
        </td>
        <td>
          <div class="text-sm">
            <p class="text-gray-900">${escapeHtml(
              note.author?.name || "Anonim"
            )}</p>
            <p class="text-gray-500 text-xs">${escapeHtml(
              note.author?.email || ""
            )}</p>
          </div>
        </td>
        <td>
          <div class="flex items-center gap-3 text-sm">
            <span class="flex items-center gap-1 text-pink-600">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
              </svg>
              ${formatNumber(note.likesCount)}
            </span>
            <span class="flex items-center gap-1 text-gray-500">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
              ${formatNumber(note.commentsCount)}
            </span>
          </div>
        </td>
        <td class="text-gray-500 text-sm">${timeAgo(note.createdAt)}</td>
        <td class="text-right">
          <div class="flex items-center justify-end gap-1">
            <a 
              href="/pages/note.html?id=${note.id}" 
              class="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              target="_blank"
              title="Lihat"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
              </svg>
            </a>
            <button 
              class="delete-note-btn p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              data-id="${note.id}"
              data-title="${escapeHtml(note.title)}"
              title="Hapus"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");

    this.setupTableEvents();
  }

  renderCards() {
    const container = document.getElementById("notes-cards");

    if (this.notes.length === 0) {
      container.innerHTML = `
        <div class="p-6 text-center text-gray-500">
          Tidak ada catatan ditemukan
        </div>
      `;
      return;
    }

    container.innerHTML = this.notes
      .map(
        (note) => `
      <div class="p-4 flex gap-4">
        <img 
          src="${note.imageUrl}" 
          alt=""
          class="w-20 h-20 rounded-xl object-cover bg-gray-100 flex-shrink-0 preview-image cursor-pointer"
          data-src="${note.imageUrl}"
        >
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="badge-primary text-xs mb-1">${
                subjectLabels[note.subject] || note.subject
              }</span>
              <h3 class="font-medium text-gray-900 line-clamp-2">
                <a href="/pages/note.html?id=${
                  note.id
                }" target="_blank" class="hover:text-primary-600">
                  ${escapeHtml(note.title)}
                </a>
              </h3>
            </div>
            <button 
              class="delete-note-btn p-2 text-red-500 hover:bg-red-50 rounded-lg flex-shrink-0"
              data-id="${note.id}"
              data-title="${escapeHtml(note.title)}"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
          <p class="text-sm text-gray-500 mt-1">${escapeHtml(
            note.author?.name || "Anonim"
          )}</p>
          <div class="flex items-center gap-4 mt-2 text-sm">
            <span class="flex items-center gap-1 text-pink-600">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
              </svg>
              ${formatNumber(note.likesCount)}
            </span>
            <span class="text-gray-400">${timeAgo(note.createdAt)}</span>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    this.setupTableEvents();
  }

  updatePagination() {
    const start = (this.page - 1) * 20 + 1;
    const end = Math.min(this.page * 20, this.total);

    document.getElementById("pagination-info").textContent =
      this.total > 0
        ? `Menampilkan ${start}-${end} dari ${this.total}`
        : "Tidak ada data";

    document.getElementById("prev-btn").disabled = this.page <= 1;
    document.getElementById("next-btn").disabled = this.page >= this.totalPages;
  }

  setupEventListeners() {
    // Search
    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener(
      "input",
      debounce(() => {
        this.page = 1;
        this.loadNotes();
      }, 500)
    );

    // Subject filter
    document
      .getElementById("subject-filter")
      .addEventListener("change", (e) => {
        this.subject = e.target.value;
        this.page = 1;
        this.loadNotes();
      });

    // Pagination
    document.getElementById("prev-btn").addEventListener("click", () => {
      if (this.page > 1) {
        this.page--;
        this.loadNotes();
      }
    });

    document.getElementById("next-btn").addEventListener("click", () => {
      if (this.page < this.totalPages) {
        this.page++;
        this.loadNotes();
      }
    });

    // Delete modal
    document.getElementById("cancel-delete").addEventListener("click", () => {
      document.getElementById("delete-modal").classList.add("hidden");
      this.deleteNoteId = null;
    });

    document.getElementById("confirm-delete").addEventListener("click", () => {
      this.deleteNote();
    });

    // Image modal
    document
      .getElementById("close-image-modal")
      .addEventListener("click", () => {
        document.getElementById("image-modal").classList.add("hidden");
      });

    document.getElementById("image-modal").addEventListener("click", (e) => {
      if (e.target.id === "image-modal") {
        document.getElementById("image-modal").classList.add("hidden");
      }
    });
  }

  setupTableEvents() {
    // Delete buttons
    document.querySelectorAll(".delete-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.deleteNoteId = btn.dataset.id;
        document.getElementById(
          "delete-note-title"
        ).textContent = `"${btn.dataset.title}"`;
        document.getElementById("delete-modal").classList.remove("hidden");
      });
    });

    // Image preview
    document.querySelectorAll(".preview-image").forEach((img) => {
      img.addEventListener("click", () => {
        document.getElementById("preview-image").src = img.dataset.src;
        document.getElementById("image-modal").classList.remove("hidden");
      });
    });
  }

  async deleteNote() {
    if (!this.deleteNoteId) return;

    const confirmBtn = document.getElementById("confirm-delete");
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Menghapus...";

    try {
      await api.adminDeleteNote(this.deleteNoteId);

      showToast("Catatan berhasil dihapus", "success");
      document.getElementById("delete-modal").classList.add("hidden");
      this.deleteNoteId = null;

      // Reload
      await this.loadNotes();
    } catch (error) {
      console.error("Failed to delete note:", error);
      showToast(error.message || "Gagal menghapus catatan", "error");
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Hapus";
    }
  }
}

// Initialize
new AdminNotes();
