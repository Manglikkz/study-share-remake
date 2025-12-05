// src/js/api.js
const API_BASE = "/api";

class ApiClient {
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;

    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Important for cookies
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Handle empty response
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan");
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // Auth - UPDATED to use username
  async login(username, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  }

  async register(username, name, password) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, name, password }),
    });
  }

  async logout() {
    return this.request("/auth/logout", { method: "POST" });
  }

  async getMe() {
    return this.request("/auth/me");
  }

  // Notes
  async getNotes(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/notes${query ? `?${query}` : ""}`);
  }

  async getNote(id, visitorId) {
    return this.request(`/notes/${id}?visitor=${visitorId}`);
  }

  async createNote(data) {
    return this.request("/notes/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateNote(id, data) {
    return this.request(`/notes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteNote(id) {
    return this.request(`/notes/${id}`, { method: "DELETE" });
  }

  async likeNote(noteId, visitorId, isLike) {
    return this.request("/notes/like", {
      method: "POST",
      body: JSON.stringify({ noteId, visitorId, isLike }),
    });
  }

  // Comments
  async getComments(noteId, visitorId) {
    return this.request(`/comments?noteId=${noteId}&visitor=${visitorId}`);
  }

  async createComment(noteId, content) {
    return this.request("/comments/create", {
      method: "POST",
      body: JSON.stringify({ noteId, content }),
    });
  }

  async likeComment(commentId, visitorId, isLike) {
    return this.request("/comments/like", {
      method: "POST",
      body: JSON.stringify({ commentId, visitorId, isLike }),
    });
  }

  // Admin
  async getAdminStats() {
    return this.request("/admin/stats");
  }

  async getAdminUsers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/users${query ? `?${query}` : ""}`);
  }

  async deleteUser(userId) {
    return this.request("/admin/users", {
      method: "DELETE",
      body: JSON.stringify({ userId }),
    });
  }

  async getAdminNotes(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/notes${query ? `?${query}` : ""}`);
  }

  async adminDeleteNote(noteId) {
    return this.request("/admin/notes", {
      method: "DELETE",
      body: JSON.stringify({ noteId }),
    });
  }
}

export const api = new ApiClient();
