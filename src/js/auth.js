// src/js/auth.js
import { api } from "./api.js";

class AuthManager {
  constructor() {
    this.user = null;
    this.listeners = [];
    this.initialized = false;
  }

  onChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  notify() {
    this.listeners.forEach((cb) => cb(this.user));
  }

  async init() {
    if (this.initialized) return this.user;

    try {
      const { user } = await api.getMe();
      this.user = user;
    } catch (error) {
      console.log("Auth init: not logged in");
      this.user = null;
    }

    this.initialized = true;
    this.notify();
    return this.user;
  }

  // UPDATED: Login with username
  async login(username, password) {
    const { user } = await api.login(username, password);
    this.user = user;
    this.notify();
    return user;
  }

  // UPDATED: Register with username + name
  async register(username, name, password) {
    const { user } = await api.register(username, name, password);
    this.user = user;
    this.notify();
    return user;
  }

  async logout() {
    await api.logout();
    this.user = null;
    this.notify();
  }

  isLoggedIn() {
    return !!this.user;
  }

  isAdmin() {
    return this.user?.role === "admin";
  }

  getUser() {
    return this.user;
  }
}

export const auth = new AuthManager();
