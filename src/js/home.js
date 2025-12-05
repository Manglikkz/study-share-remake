// src/js/home.js

import { api } from "./api.js";
import { createNoteCard, createNoteCardSkeleton } from "./components.js";
import { getUrlParams, updateUrlParams, showToast } from "./utils.js";

class HomePage {
  constructor() {
    this.notes = [];
    this.page = 1;
    this.hasMore = false;
    this.loading = false;
    this.sort = "terbaru";
    this.subject = "";
    this.search = "";

    this.init();
  }

  async init() {
    // Get initial params from URL
    const params = getUrlParams();
    this.sort = params.sort || "terbaru";
    this.subject = params.subject || "";
    this.search = params.search || "";

    // Set initial filter states
    this.updateFilterUI();

    // Load notes
    await this.loadNotes();

    // Setup event listeners
    this.setupEventListeners();
  }

  updateFilterUI() {
    // Update sort tabs
    document.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === this.sort);
    });

    // Update subject dropdown
    const subjectFilter = document.getElementById("subject-filter");
    if (subjectFilter) {
      subjectFilter.value = this.subject;
    }
  }

  async loadNotes(append = false) {
    if (this.loading) return;
    this.loading = true;

    const notesGrid = document.getElementById("notes-grid");
    const notesLoading = document.getElementById("notes-loading");
    const notesEmpty = document.getElementById("notes-empty");
    const loadMoreContainer = document.getElementById("load-more-container");

    try {
      // Show loading
      if (!append) {
        notesGrid.innerHTML = "";
        notesLoading.innerHTML = Array(8)
          .fill(createNoteCardSkeleton())
          .join("");
        notesLoading.classList.remove("hidden");
      }

      // Fetch notes
      const { notes, pagination } = await api.getNotes({
        page: this.page,
        limit: 12,
        sort: this.sort,
        subject: this.subject || undefined,
        search: this.search || undefined,
      });

      // Hide loading
      notesLoading.classList.add("hidden");
      notesLoading.innerHTML = "";

      if (append) {
        this.notes = [...this.notes, ...notes];
      } else {
        this.notes = notes;
      }

      this.hasMore = pagination.hasMore;

      // Render notes
      if (this.notes.length === 0) {
        notesEmpty.classList.remove("hidden");
        loadMoreContainer.classList.add("hidden");
      } else {
        notesEmpty.classList.add("hidden");

        if (append) {
          notesGrid.insertAdjacentHTML(
            "beforeend",
            notes.map(createNoteCard).join("")
          );
        } else {
          notesGrid.innerHTML = this.notes.map(createNoteCard).join("");
        }

        // Show/hide load more
        if (this.hasMore) {
          loadMoreContainer.classList.remove("hidden");
        } else {
          loadMoreContainer.classList.add("hidden");
        }
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
      showToast("Gagal memuat catatan", "error");
      notesLoading.classList.add("hidden");
    } finally {
      this.loading = false;
    }
  }

  setupEventListeners() {
    // Sort tabs
    document.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.sort === btn.dataset.sort) return;

        this.sort = btn.dataset.sort;
        this.page = 1;
        this.updateFilterUI();
        updateUrlParams({ sort: this.sort, page: null });
        this.loadNotes();
      });
    });

    // Subject filter
    const subjectFilter = document.getElementById("subject-filter");
    if (subjectFilter) {
      subjectFilter.addEventListener("change", () => {
        this.subject = subjectFilter.value;
        this.page = 1;
        updateUrlParams({ subject: this.subject || null, page: null });
        this.loadNotes();
      });
    }

    // Load more
    const loadMoreBtn = document.getElementById("load-more-btn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        this.page++;
        this.loadNotes(true);
      });
    }

    // Infinite scroll (optional - comment out if not needed)
    // this.setupInfiniteScroll();
  }

  setupInfiniteScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && this.hasMore && !this.loading) {
          this.page++;
          this.loadNotes(true);
        }
      },
      { threshold: 0.1 }
    );

    const loadMoreContainer = document.getElementById("load-more-container");
    if (loadMoreContainer) {
      observer.observe(loadMoreContainer);
    }
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  new HomePage();
});
