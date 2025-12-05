// src/js/note-detail.js

import { auth } from "./auth.js";
import { api } from "./api.js";
import {
  subjectLabels,
  timeAgo,
  formatNumber,
  getVisitorId,
  showToast,
  escapeHtml,
  getUrlParams,
} from "./utils.js";

class NoteDetailPage {
  constructor() {
    this.note = null;
    this.comments = [];
    this.visitorId = getVisitorId();
    this.user = null;
    this.imageZoom = 1;

    this.init();
  }

  async init() {
    // Get note ID from URL
    const params = getUrlParams();
    const noteId = params.id;

    if (!noteId) {
      this.showError();
      return;
    }

    // Get user
    this.user = await auth.init();

    // Load note
    await this.loadNote(noteId);

    // Setup event listeners
    this.setupEventListeners();
  }

  async loadNote(noteId) {
    try {
      const { note } = await api.getNote(noteId, this.visitorId);
      this.note = note;

      // Update page
      this.renderNote();

      // Load comments
      await this.loadComments();

      // Update meta tags
      this.updateMetaTags();
    } catch (error) {
      console.error("Failed to load note:", error);
      this.showError();
    }
  }

  renderNote() {
    const note = this.note;

    // Hide loading, show content
    document.getElementById("loading-state").classList.add("hidden");
    document.getElementById("note-content").classList.remove("hidden");

    // Subject
    document.getElementById("note-subject").textContent =
      subjectLabels[note.subject] || note.subject;

    // Title
    document.getElementById("note-title").textContent = note.title;
    document.title = `${note.title} - Catatan Sekolah`;

    // Author
    const authorAvatar = document.getElementById("author-avatar");
    authorAvatar.querySelector("span").textContent =
      note.author?.name?.charAt(0).toUpperCase() || "?";
    document.getElementById("author-name").textContent =
      note.author?.name || "Anonim";
    document.getElementById("note-date").textContent = timeAgo(note.createdAt);

    // Image
    const noteImage = document.getElementById("note-image");
    noteImage.src = note.imageUrl;
    noteImage.alt = note.title;

    // Description
    if (note.description) {
      document.getElementById("note-description").textContent =
        note.description;
      document
        .getElementById("note-description-container")
        .classList.remove("hidden");
    }

    // Like/Dislike counts
    document.getElementById("like-count").textContent = formatNumber(
      note.likesCount
    );
    document.getElementById("dislike-count").textContent = formatNumber(
      note.dislikesCount
    );

    // User reaction
    this.updateReactionButtons(note.userReaction);

    // Comment count
    document.getElementById("comment-count-badge").textContent = formatNumber(
      note.commentsCount
    );
    document.getElementById(
      "comments-count"
    ).textContent = `(${note.commentsCount})`;

    // Owner actions
    if (
      this.user &&
      (this.user.id === note.authorId || this.user.role === "admin")
    ) {
      document.getElementById("owner-actions").classList.remove("hidden");
      document.getElementById(
        "edit-btn"
      ).href = `/pages/create.html?edit=${note.id}`;
    }

    // Comment form
    if (this.user) {
      document
        .getElementById("comment-form-container")
        .classList.remove("hidden");
      document.getElementById("comment-login-prompt").classList.add("hidden");

      const avatar = document.getElementById("comment-avatar");
      avatar.innerHTML = `<span class="text-sm font-medium text-primary-600">${this.user.name
        ?.charAt(0)
        .toUpperCase()}</span>`;
      avatar.classList.remove("bg-gray-200");
      avatar.classList.add("bg-primary-100");
    } else {
      document.getElementById("comment-form-container").classList.add("hidden");
      document
        .getElementById("comment-login-prompt")
        .classList.remove("hidden");
    }
  }

  updateReactionButtons(reaction) {
    const likeBtn = document.getElementById("like-btn");
    const dislikeBtn = document.getElementById("dislike-btn");

    likeBtn.classList.remove("active");
    dislikeBtn.classList.remove("active", "dislike-btn");

    if (reaction === "like") {
      likeBtn.classList.add("active");
    } else if (reaction === "dislike") {
      dislikeBtn.classList.add("active", "dislike-btn");
    }
  }

  async loadComments() {
    const commentsLoading = document.getElementById("comments-loading");
    const commentsList = document.getElementById("comments-list");
    const commentsEmpty = document.getElementById("comments-empty");

    try {
      const { comments } = await api.getComments(this.note.id, this.visitorId);
      this.comments = comments;

      commentsLoading.classList.add("hidden");

      if (comments.length === 0) {
        commentsEmpty.classList.remove("hidden");
        return;
      }

      commentsList.innerHTML = comments
        .map((comment) => this.createCommentHtml(comment))
        .join("");
      this.setupCommentListeners();
    } catch (error) {
      console.error("Failed to load comments:", error);
      commentsLoading.innerHTML =
        '<p class="text-red-500 text-sm">Gagal memuat komentar</p>';
    }
  }

  createCommentHtml(comment) {
    const isOwner = this.user && this.user.id === comment.author?.id;

    return `
      <div class="flex gap-3" data-comment-id="${comment.id}">
        <div class="w-8 h-8 rounded-full bg-primary-100 flex-shrink-0 flex items-center justify-center">
          <span class="text-sm font-medium text-primary-600">
            ${comment.author?.name?.charAt(0).toUpperCase() || "?"}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="bg-gray-50 rounded-xl px-4 py-3">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-medium text-gray-900 text-sm">${escapeHtml(
                comment.author?.name || "Anonim"
              )}</span>
              <span class="text-xs text-gray-400">${timeAgo(
                comment.createdAt
              )}</span>
            </div>
            <p class="text-gray-700 text-sm whitespace-pre-wrap break-words">${escapeHtml(
              comment.content
            )}</p>
          </div>
          
          <!-- Comment actions -->
          <div class="flex items-center gap-4 mt-2 ml-2">
            <button class="comment-like-btn flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600 ${
              comment.userReaction === "like" ? "text-primary-600" : ""
            }" data-comment-id="${comment.id}" data-is-like="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
              </svg>
              <span class="comment-like-count">${comment.likesCount || 0}</span>
            </button>
            
            <button class="comment-dislike-btn flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 ${
              comment.userReaction === "dislike" ? "text-red-600" : ""
            }" data-comment-id="${comment.id}" data-is-like="false">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"/>
              </svg>
              <span class="comment-dislike-count">${
                comment.dislikesCount || 0
              }</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  setupEventListeners() {
    // Like button
    document.getElementById("like-btn").addEventListener("click", () => {
      this.handleReaction(true);
    });

    // Dislike button
    document.getElementById("dislike-btn").addEventListener("click", () => {
      this.handleReaction(false);
    });

    // Scroll to comments
    document
      .getElementById("scroll-comments-btn")
      .addEventListener("click", () => {
        document
          .getElementById("comments-list")
          .scrollIntoView({ behavior: "smooth" });
      });

    // Share button
    document.getElementById("share-btn").addEventListener("click", () => {
      this.openShareModal();
    });

    // Image fullscreen
    const noteImage = document.getElementById("note-image");
    const fullscreenBtn = document.getElementById("fullscreen-btn");

    [noteImage, fullscreenBtn].forEach((el) => {
      el.addEventListener("click", () => this.openImageModal());
    });

    this.setupImageModal();
    this.setupShareModal();
    this.setupDeleteModal();
    this.setupCommentForm();
  }

  setupCommentListeners() {
    // Like/dislike comment buttons
    document
      .querySelectorAll(".comment-like-btn, .comment-dislike-btn")
      .forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const commentId = btn.dataset.commentId;
          const isLike = btn.dataset.isLike === "true";
          this.handleCommentReaction(commentId, isLike);
        });
      });
  }

  async handleReaction(isLike) {
    try {
      const result = await api.likeNote(this.note.id, this.visitorId, isLike);

      // Update counts
      document.getElementById("like-count").textContent = formatNumber(
        result.likesCount
      );
      document.getElementById("dislike-count").textContent = formatNumber(
        result.dislikesCount
      );

      // Update buttons
      this.updateReactionButtons(result.userReaction);

      // Update local note data
      this.note.likesCount = result.likesCount;
      this.note.dislikesCount = result.dislikesCount;
    } catch (error) {
      console.error("Failed to react:", error);
      showToast("Gagal memberikan reaksi", "error");
    }
  }

  async handleCommentReaction(commentId, isLike) {
    try {
      const result = await api.likeComment(commentId, this.visitorId, isLike);

      // Update UI
      const commentEl = document.querySelector(
        `[data-comment-id="${commentId}"]`
      );
      if (commentEl) {
        const likeBtn = commentEl.querySelector(".comment-like-btn");
        const dislikeBtn = commentEl.querySelector(".comment-dislike-btn");
        const likeCount = commentEl.querySelector(".comment-like-count");
        const dislikeCount = commentEl.querySelector(".comment-dislike-count");

        likeCount.textContent = result.likesCount;
        dislikeCount.textContent = result.dislikesCount;

        // Update button states
        likeBtn.classList.remove("text-primary-600");
        dislikeBtn.classList.remove("text-red-600");

        if (result.userReaction === "like") {
          likeBtn.classList.add("text-primary-600");
        } else if (result.userReaction === "dislike") {
          dislikeBtn.classList.add("text-red-600");
        }
      }
    } catch (error) {
      console.error("Failed to react to comment:", error);
      showToast("Gagal memberikan reaksi", "error");
    }
  }

  setupCommentForm() {
    const form = document.getElementById("comment-form");
    const input = document.getElementById("comment-input");
    const charCount = document.getElementById("comment-char-count");
    const submitBtn = document.getElementById("comment-submit-btn");
    const btnText = document.getElementById("comment-btn-text");
    const btnLoading = document.getElementById("comment-btn-loading");

    // Character count
    input.addEventListener("input", () => {
      charCount.textContent = input.value.length;
    });

    // Submit
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const content = input.value.trim();
      if (!content) {
        showToast("Tulis komentar terlebih dahulu", "error");
        return;
      }

      // Show loading
      submitBtn.disabled = true;
      btnText.classList.add("hidden");
      btnLoading.classList.remove("hidden");

      try {
        const { comment } = await api.createComment(this.note.id, content);

        // Add to list
        const commentsList = document.getElementById("comments-list");
        const commentsEmpty = document.getElementById("comments-empty");

        commentsEmpty.classList.add("hidden");
        commentsList.insertAdjacentHTML(
          "afterbegin",
          this.createCommentHtml({
            ...comment,
            author: { id: this.user.id, name: this.user.name },
          })
        );

        this.setupCommentListeners();

        // Update count
        const count =
          parseInt(
            document
              .getElementById("comments-count")
              .textContent.replace(/[()]/g, "")
          ) + 1;
        document.getElementById("comments-count").textContent = `(${count})`;
        document.getElementById("comment-count-badge").textContent =
          formatNumber(count);

        // Clear input
        input.value = "";
        charCount.textContent = "0";

        showToast("Komentar berhasil ditambahkan", "success");
      } catch (error) {
        console.error("Failed to add comment:", error);
        showToast(error.message || "Gagal menambahkan komentar", "error");
      } finally {
        submitBtn.disabled = false;
        btnText.classList.remove("hidden");
        btnLoading.classList.add("hidden");
      }
    });
  }

  setupImageModal() {
    const modal = document.getElementById("image-modal");
    const modalImage = document.getElementById("modal-image");
    const closeBtn = document.getElementById("close-modal");
    const zoomIn = document.getElementById("zoom-in");
    const zoomOut = document.getElementById("zoom-out");
    const zoomReset = document.getElementById("zoom-reset");

    closeBtn.addEventListener("click", () => {
      modal.classList.add("hidden");
      document.body.style.overflow = "";
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.add("hidden");
        document.body.style.overflow = "";
      }
    });

    // Zoom controls
    zoomIn.addEventListener("click", () => {
      this.imageZoom = Math.min(this.imageZoom + 0.25, 3);
      this.updateImageZoom(modalImage, zoomReset);
    });

    zoomOut.addEventListener("click", () => {
      this.imageZoom = Math.max(this.imageZoom - 0.25, 0.5);
      this.updateImageZoom(modalImage, zoomReset);
    });

    zoomReset.addEventListener("click", () => {
      this.imageZoom = 1;
      this.updateImageZoom(modalImage, zoomReset);
    });

    // Pinch zoom for mobile
    let initialDistance = 0;
    modal.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        initialDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    });

    modal.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const currentDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scale = currentDistance / initialDistance;
        this.imageZoom = Math.max(0.5, Math.min(3, this.imageZoom * scale));
        this.updateImageZoom(modalImage, zoomReset);
        initialDistance = currentDistance;
      }
    });

    // Keyboard
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("hidden")) {
        if (e.key === "Escape") {
          modal.classList.add("hidden");
          document.body.style.overflow = "";
        } else if (e.key === "+" || e.key === "=") {
          this.imageZoom = Math.min(this.imageZoom + 0.25, 3);
          this.updateImageZoom(modalImage, zoomReset);
        } else if (e.key === "-") {
          this.imageZoom = Math.max(this.imageZoom - 0.25, 0.5);
          this.updateImageZoom(modalImage, zoomReset);
        }
      }
    });
  }

  openImageModal() {
    const modal = document.getElementById("image-modal");
    const modalImage = document.getElementById("modal-image");
    const zoomReset = document.getElementById("zoom-reset");

    modalImage.src = this.note.imageUrl;
    this.imageZoom = 1;
    this.updateImageZoom(modalImage, zoomReset);

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  updateImageZoom(img, resetBtn) {
    img.style.transform = `scale(${this.imageZoom})`;
    resetBtn.textContent = `${Math.round(this.imageZoom * 100)}%`;
  }

  setupShareModal() {
    const modal = document.getElementById("share-modal");
    const closeBtn = document.getElementById("close-share-modal");
    const urlInput = document.getElementById("share-url");
    const copyBtn = document.getElementById("copy-url-btn");

    closeBtn.addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.add("hidden");
      }
    });

    // Copy URL
    copyBtn.addEventListener("click", () => {
      this.copyToClipboard(urlInput.value);
    });

    document.getElementById("share-copy").addEventListener("click", () => {
      this.copyToClipboard(urlInput.value);
    });

    // Share to WhatsApp
    document.getElementById("share-whatsapp").addEventListener("click", () => {
      const text = `${this.note.title}\n${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    });

    // Share to Telegram
    document.getElementById("share-telegram").addEventListener("click", () => {
      const text = `${this.note.title}`;
      window.open(
        `https://t.me/share/url?url=${encodeURIComponent(
          window.location.href
        )}&text=${encodeURIComponent(text)}`,
        "_blank"
      );
    });

    // Share to Twitter/X
    document.getElementById("share-twitter").addEventListener("click", () => {
      const text = `${this.note.title}`;
      window.open(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          window.location.href
        )}&text=${encodeURIComponent(text)}`,
        "_blank"
      );
    });
  }

  openShareModal() {
    const modal = document.getElementById("share-modal");
    const urlInput = document.getElementById("share-url");

    urlInput.value = window.location.href;
    modal.classList.remove("hidden");

    // Try native share API first on mobile
    if (navigator.share) {
      navigator
        .share({
          title: this.note.title,
          text: `Lihat catatan: ${this.note.title}`,
          url: window.location.href,
        })
        .then(() => {
          modal.classList.add("hidden");
        })
        .catch(() => {
          // User cancelled or error, show modal instead
        });
    }
  }

  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Link berhasil disalin", "success");
    } catch {
      // Fallback
      const input = document.createElement("input");
      input.value = text;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      showToast("Link berhasil disalin", "success");
    }
  }

  setupDeleteModal() {
    const modal = document.getElementById("delete-modal");
    const deleteBtn = document.getElementById("delete-btn");
    const cancelBtn = document.getElementById("cancel-delete");
    const confirmBtn = document.getElementById("confirm-delete");

    deleteBtn?.addEventListener("click", () => {
      modal.classList.remove("hidden");
    });

    cancelBtn.addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    confirmBtn.addEventListener("click", async () => {
      try {
        confirmBtn.disabled = true;
        confirmBtn.textContent = "Menghapus...";

        await api.deleteNote(this.note.id);

        showToast("Catatan berhasil dihapus", "success");
        window.location.href = "/";
      } catch (error) {
        console.error("Failed to delete note:", error);
        showToast("Gagal menghapus catatan", "error");
        confirmBtn.disabled = false;
        confirmBtn.textContent = "Hapus";
      }
    });
  }

  updateMetaTags() {
    // Update OG tags for better sharing
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", this.note.title);
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute("content", this.note.imageUrl);
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", window.location.href);

    // Add description meta
    let descMeta = document.querySelector('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement("meta");
      descMeta.name = "description";
      document.head.appendChild(descMeta);
    }
    descMeta.content =
      this.note.description ||
      `Catatan ${subjectLabels[this.note.subject]} oleh ${
        this.note.author?.name
      }`;
  }

  showError() {
    document.getElementById("loading-state").classList.add("hidden");
    document.getElementById("error-state").classList.remove("hidden");
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  new NoteDetailPage();
});
