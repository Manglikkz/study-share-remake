// src/js/admin/dashboard.js

import { api } from "../../js/api.js";
import { createAdminLayout, initAdminLayout } from "../../js/admin/layout.js";
import { subjectLabels, timeAgo, formatNumber, escapeHtml } from "../../js/utils.js";

class AdminDashboard {
  constructor() {
    this.init();
  }

  async init() {
    // Inject layout
    document.getElementById("admin-layout").innerHTML =
      createAdminLayout("dashboard");

    // Initialize layout (check auth, setup events)
    const user = await initAdminLayout();
    if (!user) return;

    // Load dashboard data
    await this.loadStats();
  }

  async loadStats() {
    try {
      const data = await api.getAdminStats();

      // Update stats
      document.getElementById("stat-users").textContent = formatNumber(
        data.stats.totalUsers
      );
      document.getElementById("stat-notes").textContent = formatNumber(
        data.stats.totalNotes
      );
      document.getElementById("stat-comments").textContent = formatNumber(
        data.stats.totalComments
      );
      document.getElementById("stat-likes").textContent = formatNumber(
        data.stats.totalLikes
      );

      // Render activity logs
      this.renderActivityLogs(data.recentLogs);

      // Render top notes
      this.renderTopNotes(data.topNotes);

      // Render recent notes table
      this.renderRecentNotes(data.recentNotes);
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  }

  renderActivityLogs(logs) {
    const container = document.getElementById("activity-list");

    if (logs.length === 0) {
      container.innerHTML = `
        <div class="py-8 text-center text-gray-500">
          Belum ada aktivitas
        </div>
      `;
      return;
    }

    container.innerHTML = logs
      .map((log) => {
        const { icon, color, text } = this.getActivityInfo(log);
        return `
        <div class="activity-item">
          <div class="activity-icon ${color}">
            ${icon}
          </div>
          <div class="activity-content">
            <p class="activity-text">${text}</p>
            <p class="activity-time">${timeAgo(log.createdAt)}</p>
          </div>
        </div>
      `;
      })
      .join("");
  }

  getActivityInfo(log) {
    const userName = log.user?.name || "Seseorang";

    switch (log.action) {
      case "create_note":
        return {
          icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>',
          color: "bg-green-100 text-green-600",
          text: `<strong>${escapeHtml(userName)}</strong> membuat catatan baru`,
        };
      case "comment":
        return {
          icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>',
          color: "bg-blue-100 text-blue-600",
          text: `<strong>${escapeHtml(userName)}</strong> menambahkan komentar`,
        };
      case "like_note":
        return {
          icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/></svg>',
          color: "bg-pink-100 text-pink-600",
          text: `<strong>${escapeHtml(userName)}</strong> menyukai catatan`,
        };
      case "dislike_note":
        return {
          icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"/></svg>',
          color: "bg-gray-100 text-gray-600",
          text: `<strong>${escapeHtml(
            userName
          )}</strong> tidak menyukai catatan`,
        };
      default:
        return {
          icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
          color: "bg-gray-100 text-gray-600",
          text: `<strong>${escapeHtml(userName)}</strong> melakukan aksi`,
        };
    }
  }

  renderTopNotes(notes) {
    const container = document.getElementById("top-notes-list");

    if (notes.length === 0) {
      container.innerHTML = `
        <div class="p-6 text-center text-gray-500">
          Belum ada catatan
        </div>
      `;
      return;
    }

    container.innerHTML = notes
      .map(
        (note, index) => `
      <a href="/pages/note.html?id=${
        note.id
      }" class="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
        <span class="w-6 h-6 rounded-full ${
          index < 3
            ? "bg-primary-100 text-primary-600"
            : "bg-gray-100 text-gray-600"
        } flex items-center justify-center text-sm font-bold">
          ${index + 1}
        </span>
        <div class="flex-1 min-w-0">
          <p class="font-medium text-gray-900 truncate">${escapeHtml(
            note.title
          )}</p>
          <p class="text-sm text-gray-500">${note.author?.name || "Anonim"}</p>
        </div>
        <div class="flex items-center gap-1 text-sm text-gray-500">
          <svg class="w-4 h-4 text-pink-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
          ${formatNumber(note.likesCount)}
        </div>
      </a>
    `
      )
      .join("");
  }

  renderRecentNotes(notes) {
    const tbody = document.getElementById("recent-notes-table");

    if (notes.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-8 text-gray-500">
            Belum ada catatan
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = notes
      .map(
        (note) => `
      <tr>
        <td>
          <a href="/pages/note.html?id=${
            note.id
          }" class="font-medium text-gray-900 hover:text-primary-600">
            ${escapeHtml(note.title)}
          </a>
        </td>
        <td>
          <span class="badge-primary">${
            subjectLabels[note.subject] || note.subject
          }</span>
        </td>
        <td class="text-gray-600">${escapeHtml(
          note.author?.name || "Anonim"
        )}</td>
        <td class="text-gray-600">${formatNumber(note.likesCount || 0)}</td>
        <td class="text-gray-500">${timeAgo(note.createdAt)}</td>
      </tr>
    `
      )
      .join("");
  }
}

// Initialize
new AdminDashboard();
