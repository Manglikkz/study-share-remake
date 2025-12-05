// src/js/admin/users.js

import { api } from "../../js/api.js";
import { createAdminLayout, initAdminLayout } from "../../js/admin/layout.js";
import { timeAgo, escapeHtml, showToast, debounce } from "../../js/utils.js";

class AdminUsers {
  constructor() {
    this.users = [];
    this.page = 1;
    this.totalPages = 1;
    this.total = 0;
    this.deleteUserId = null;

    this.init();
  }

  async init() {
    // Inject layout
    document.getElementById("admin-layout").innerHTML =
      createAdminLayout("users");

    // Initialize layout
    const user = await initAdminLayout();
    if (!user) return;

    // Load users
    await this.loadUsers();

    // Setup events
    this.setupEventListeners();
  }

  async loadUsers() {
    const tbody = document.getElementById("users-table");

    try {
      const data = await api.getAdminUsers({ page: this.page, limit: 20 });

      this.users = data.users;
      this.total = data.pagination.total;
      this.totalPages = data.pagination.totalPages;

      document.getElementById("total-users").textContent = this.total;

      this.renderTable();
      this.updatePagination();
    } catch (error) {
      console.error("Failed to load users:", error);
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-8 text-red-500">
            Gagal memuat data
          </td>
        </tr>
      `;
    }
  }

  renderTable() {
    const tbody = document.getElementById("users-table");

    if (this.users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-8 text-gray-500">
            Tidak ada murid ditemukan
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = this.users
      .map(
        (user) => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full ${
              user.role === "admin" ? "bg-purple-100" : "bg-primary-100"
            } flex items-center justify-center flex-shrink-0">
              <span class="font-medium ${
                user.role === "admin" ? "text-purple-600" : "text-primary-600"
              }">
                ${user.name?.charAt(0).toUpperCase() || "?"}
              </span>
            </div>
            <div>
              <p class="font-medium text-gray-900">${escapeHtml(user.name)}</p>
              ${
                user.role === "admin"
                  ? '<span class="text-xs text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">Admin</span>'
                  : ""
              }
            </div>
          </div>
        </td>
        <td class="text-gray-600">${escapeHtml(user.email)}</td>
        <td>
          <span class="font-medium text-gray-900">${user.notesCount || 0}</span>
          <span class="text-gray-500">catatan</span>
        </td>
        <td class="text-gray-500">${timeAgo(user.createdAt)}</td>
        <td class="text-right">
          ${
            user.role !== "admin"
              ? `
            <button 
              class="delete-user-btn p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              data-id="${user.id}"
              data-name="${escapeHtml(user.name)}"
              title="Hapus"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          `
              : `
            <span class="text-gray-400 text-sm">-</span>
          `
          }
        </td>
      </tr>
    `
      )
      .join("");

    // Setup delete buttons
    this.setupDeleteButtons();
  }

  updatePagination() {
    const start = (this.page - 1) * 20 + 1;
    const end = Math.min(this.page * 20, this.total);

    document.getElementById(
      "pagination-info"
    ).textContent = `Menampilkan ${start}-${end} dari ${this.total}`;

    document.getElementById("prev-btn").disabled = this.page <= 1;
    document.getElementById("next-btn").disabled = this.page >= this.totalPages;
  }

  setupEventListeners() {
    // Search
    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener(
      "input",
      debounce(() => {
        // For now, just reload. In production, add search to API
        this.page = 1;
        this.loadUsers();
      }, 500)
    );

    // Pagination
    document.getElementById("prev-btn").addEventListener("click", () => {
      if (this.page > 1) {
        this.page--;
        this.loadUsers();
      }
    });

    document.getElementById("next-btn").addEventListener("click", () => {
      if (this.page < this.totalPages) {
        this.page++;
        this.loadUsers();
      }
    });

    // Delete modal
    document.getElementById("cancel-delete").addEventListener("click", () => {
      document.getElementById("delete-modal").classList.add("hidden");
      this.deleteUserId = null;
    });

    document.getElementById("confirm-delete").addEventListener("click", () => {
      this.deleteUser();
    });
  }

  setupDeleteButtons() {
    document.querySelectorAll(".delete-user-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.deleteUserId = btn.dataset.id;
        document.getElementById("delete-user-name").textContent =
          btn.dataset.name;
        document.getElementById("delete-modal").classList.remove("hidden");
      });
    });
  }

  async deleteUser() {
    if (!this.deleteUserId) return;

    const confirmBtn = document.getElementById("confirm-delete");
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Menghapus...";

    try {
      await api.deleteUser(this.deleteUserId);

      showToast("Murid berhasil dihapus", "success");
      document.getElementById("delete-modal").classList.add("hidden");
      this.deleteUserId = null;

      // Reload
      await this.loadUsers();
    } catch (error) {
      console.error("Failed to delete user:", error);
      showToast(error.message || "Gagal menghapus murid", "error");
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Hapus";
    }
  }
}

// Initialize
new AdminUsers();
