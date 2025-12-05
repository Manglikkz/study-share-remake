// src/js/error-handler.js

class ErrorHandler {
  constructor() {
    this.init();
  }

  init() {
    // Global error handler
    window.onerror = (message, source, lineno, colno, error) => {
      this.logError({
        type: "javascript",
        message,
        source,
        lineno,
        colno,
        stack: error?.stack,
      });
      return false;
    };

    // Unhandled promise rejection
    window.addEventListener("unhandledrejection", (event) => {
      this.logError({
        type: "promise",
        message: event.reason?.message || "Unhandled Promise Rejection",
        stack: event.reason?.stack,
      });
    });

    // Network errors
    window.addEventListener(
      "error",
      (event) => {
        if (event.target?.tagName === "IMG") {
          this.handleImageError(event.target);
        }
      },
      true
    );
  }

  logError(error) {
    console.error("Error caught:", error);

    // In production, send to error tracking service
    if (import.meta.env.PROD) {
      // Send to your error tracking service
      // this.sendToErrorService(error);
    }
  }

  handleImageError(img) {
    // Set fallback image
    if (!img.dataset.fallback) {
      img.dataset.fallback = "true";
      img.src = "https://placehold.co/400x300/e2e8f0/64748b?text=No+Image";
      img.alt = "Image not available";
    }
  }

  showErrorUI(message = "Terjadi kesalahan") {
    const container = document.getElementById("notes-error");
    if (container) {
      container.classList.remove("hidden");
      container.querySelector("h3").textContent = message;
    }
  }
}

export const errorHandler = new ErrorHandler();
