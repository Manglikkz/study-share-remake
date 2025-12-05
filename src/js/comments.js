// src/js/comments.js

import { api } from "./api.js";
import { timeAgo, escapeHtml, getVisitorId, showToast } from "./utils.js";

export class CommentsManager {
  constructor(noteId, containerEl, options = {}) {
    this.noteId = noteId;
    this.container = containerEl;
    this.visitorId = getVisitorId();
    this.user = options.user || null;
    this.comments = [];
    this.onCountChange = options.onCountChange || (() => {});
  }

  async load() {
    try {
      const { comments } = await api.getComments(this.noteId, this.visitorId);
      this.comments = comments;
      this.render();
    } catch (error) {
      console.error("Failed to load comments:", error);
      this.container.innerHTML =
        '<p class="text-red-500 text-sm">Gagal memuat komentar</p>';
    }
  }

  render() {
    if (this.comments.length === 0) {
      this.container.innerHTML = `
        <div class="text-center py-8">
          <p class="text-gray-500">Belum ada komentar</p>
          <p class="text-sm text-gray-400">Jadilah yang pertama berkomentar!</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = this.comments
      .map((c) => this.createCommentHtml(c))
      .join("");
    this.setupListeners();
  }

  createCommentHtml(comment) {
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
          <div class="flex items-center gap-4 mt-2 ml-2">
            <button 
              class="comment-like-btn flex items-center gap-1 text-xs ${
                comment.userReaction === "like"
                  ? "text-primary-600"
                  : "text-gray-500 hover:text-primary-600"
              }" 
              data-id="${comment.id}" 
              data-action="like"
            >
              <svg class="w-4 h-4" fill="${
                comment.userReaction === "like" ? "currentColor" : "none"
              }" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
              </svg>
              <span>${comment.likesCount || 0}</span>
            </button>
            <button 
              class="comment-dislike-btn flex items-center gap-1 text-xs ${
                comment.userReaction === "dislike"
                  ? "text-red-600"
                  : "text-gray-500 hover:text-red-600"
              }" 
              data-id="${comment.id}" 
              data-action="dislike"
            >
              <svg class="w-4 h-4" fill="${
                comment.userReaction === "dislike" ? "currentColor" : "none"
              }" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"/>
              </svg>
              <span>${comment.dislikesCount || 0}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  setupListeners() {
    this.container.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => this.handleReaction(btn));
    });
  }

  async handleReaction(btn) {
    const commentId = btn.dataset.id;
    const isLike = btn.dataset.action === "like";

    try {
      const result = await api.likeComment(commentId, this.visitorId, isLike);

      // Update local data
      const comment = this.comments.find((c) => c.id === commentId);
      if (comment) {
        comment.likesCount = result.likesCount;
        comment.dislikesCount = result.dislikesCount;
        comment.userReaction = result.userReaction;
      }

      // Re-render this comment
      const commentEl = this.container.querySelector(
        `[data-comment-id="${commentId}"]`
      );
      if (commentEl) {
        commentEl.outerHTML = this.createCommentHtml(comment);
        this.setupListeners();
      }
    } catch (error) {
      console.error("Failed to react:", error);
      showToast("Gagal memberikan reaksi", "error");
    }
  }

  async addComment(content) {
    if (!this.user) {
      throw new Error("Login untuk berkomentar");
    }

    const { comment } = await api.createComment(this.noteId, content);

    // Add to beginning of list
    this.comments.unshift({
      ...comment,
      author: { id: this.user.id, name: this.user.name },
      likesCount: 0,
      dislikesCount: 0,
      userReaction: null,
    });

    this.render();
    this.onCountChange(this.comments.length);

    return comment;
  }
}
