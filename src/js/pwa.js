// src/js/pwa.js

class PWAManager {
  constructor() {
    this.deferredPrompt = null;
    this.installBanner = document.getElementById("install-banner");
    this.installBtn = document.getElementById("install-btn");
    this.dismissBtn = document.getElementById("dismiss-install");

    this.init();
  }

  init() {
    // Listen for install prompt
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      this.deferredPrompt = e;

      // Check if user has dismissed before
      const dismissed = localStorage.getItem("pwa-install-dismissed");
      const dismissedTime = dismissed ? parseInt(dismissed) : 0;
      const daysSinceDismissed =
        (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);

      // Show banner if not dismissed or dismissed more than 7 days ago
      if (!dismissed || daysSinceDismissed > 7) {
        setTimeout(() => this.showInstallBanner(), 3000);
      }
    });

    // Install button click
    this.installBtn?.addEventListener("click", () => this.installPWA());

    // Dismiss button click
    this.dismissBtn?.addEventListener("click", () => this.dismissBanner());

    // Listen for successful install
    window.addEventListener("appinstalled", () => {
      this.hideInstallBanner();
      this.deferredPrompt = null;
      console.log("PWA installed successfully");
    });

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      console.log("Running as installed PWA");
    }

    // Handle offline/online status
    this.handleConnectivity();
  }

  showInstallBanner() {
    if (this.installBanner && this.deferredPrompt) {
      this.installBanner.classList.remove("hidden");
      this.installBanner.classList.add("animate-slide-up");
    }
  }

  hideInstallBanner() {
    if (this.installBanner) {
      this.installBanner.classList.add("hidden");
    }
  }

  dismissBanner() {
    this.hideInstallBanner();
    localStorage.setItem("pwa-install-dismissed", Date.now().toString());
  }

  async installPWA() {
    if (!this.deferredPrompt) return;

    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;

    console.log("Install prompt outcome:", outcome);

    this.deferredPrompt = null;
    this.hideInstallBanner();
  }

  handleConnectivity() {
    const updateOnlineStatus = () => {
      if (!navigator.onLine) {
        this.showOfflineToast();
      }
    };

    window.addEventListener("online", () => {
      this.showToast("Kembali online", "success");
    });

    window.addEventListener("offline", () => {
      this.showOfflineToast();
    });

    updateOnlineStatus();
  }

  showOfflineToast() {
    this.showToast("Kamu sedang offline", "error");
  }

  showToast(message, type = "info") {
    const existing = document.querySelector(".pwa-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = `pwa-toast fixed top-16 left-4 right-4 md:left-auto md:right-4 md:w-80 
                       ${type === "error" ? "bg-red-600" : "bg-green-600"} 
                       text-white px-4 py-3 rounded-xl shadow-lg z-50 
                       transform -translate-y-full opacity-0 transition-all duration-300`;
    toast.textContent = message;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove("-translate-y-full", "opacity-0");
    });

    setTimeout(() => {
      toast.classList.add("-translate-y-full", "opacity-0");
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

// Initialize
new PWAManager();
