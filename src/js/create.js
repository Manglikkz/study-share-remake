// src/js/create.js

import { auth } from "./auth.js";
import { api } from "./api.js";
import { compressImage } from "./upload.js";
import { showToast, getUrlParams } from "./utils.js";

class CreatePage {
  constructor() {
    this.imageUrl = null;
    this.isEdit = false;
    this.editNoteId = null;
    this.originalNote = null;

    this.init();
  }

  async init() {
    // Check auth
    const user = await auth.init();
    if (!user) {
      showToast("Login untuk upload catatan", "error");
      window.location.href = "/pages/login.html";
      return;
    }

    // Check if edit mode
    const params = getUrlParams();
    if (params.edit) {
      this.isEdit = true;
      this.editNoteId = params.edit;
      await this.loadNoteForEdit();
    }

    this.setupEventListeners();
  }

  async loadNoteForEdit() {
    try {
      const { note } = await api.getNote(this.editNoteId, "");

      // Check ownership
      const user = auth.getUser();
      if (note.authorId !== user.id && user.role !== "admin") {
        showToast("Kamu tidak bisa edit catatan ini", "error");
        window.location.href = "/";
        return;
      }

      this.originalNote = note;

      // Update page title
      document.getElementById("page-title").textContent = "Edit Catatan";
      document.getElementById("btn-text").textContent = "Simpan Perubahan";

      // Fill form
      document.getElementById("title").value = note.title;
      document.getElementById("subject").value = note.subject;
      document.getElementById("description").value = note.description || "";

      // Show image preview
      this.imageUrl = note.imageUrl;
      document.getElementById("image-url").value = note.imageUrl;
      document.getElementById("preview-image").src = note.imageUrl;
      document.getElementById("upload-placeholder").classList.add("hidden");
      document.getElementById("upload-preview").classList.remove("hidden");

      // Update character counts
      this.updateCharCount("title", "title-count", 100);
      this.updateCharCount("description", "desc-count", 500);
    } catch (error) {
      console.error("Failed to load note:", error);
      showToast("Gagal memuat catatan", "error");
      window.location.href = "/pages/my-notes.html";
    }
  }

  setupEventListeners() {
    const form = document.getElementById("note-form");
    const fileInput = document.getElementById("file-input");
    const uploadArea = document.getElementById("upload-area");
    const removeImageBtn = document.getElementById("remove-image-btn");
    const titleInput = document.getElementById("title");
    const descInput = document.getElementById("description");

    // Character count
    titleInput.addEventListener("input", () => {
      this.updateCharCount("title", "title-count", 100);
    });

    descInput.addEventListener("input", () => {
      this.updateCharCount("description", "desc-count", 500);
    });

    // Drag and drop
    uploadArea.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadArea.classList.add("border-primary-500", "bg-primary-50");
    });

    uploadArea.addEventListener("dragleave", () => {
      uploadArea.classList.remove("border-primary-500", "bg-primary-50");
    });

    uploadArea.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadArea.classList.remove("border-primary-500", "bg-primary-50");

      const file = e.dataTransfer.files[0];
      if (file) {
        this.handleFileSelect(file);
      }
    });

    // File input change
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        this.handleFileSelect(file);
      }
    });

    // Remove image
    removeImageBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.removeImage();
    });

    // Form submit
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  updateCharCount(inputId, countId, max) {
    const input = document.getElementById(inputId);
    const count = document.getElementById(countId);
    const length = input.value.length;
    count.textContent = length;

    if (length > max * 0.9) {
      count.classList.add("text-orange-500");
    } else {
      count.classList.remove("text-orange-500");
    }
  }

  async handleFileSelect(file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      showToast("File harus berupa gambar", "error");
      return;
    }

    // Validate size
    if (file.size > 4 * 1024 * 1024) {
      showToast("Ukuran file maksimal 4MB", "error");
      return;
    }

    // Show uploading state
    document.getElementById("upload-placeholder").classList.add("hidden");
    document.getElementById("upload-preview").classList.add("hidden");
    document.getElementById("upload-progress").classList.remove("hidden");

    try {
      // Compress image
      const compressedFile = await compressImage(file, 1200, 0.85);

      // Upload file
      const imageUrl = await this.uploadFile(compressedFile);

      this.imageUrl = imageUrl;
      document.getElementById("image-url").value = imageUrl;

      // Show preview
      document.getElementById("preview-image").src = imageUrl;
      document.getElementById("upload-progress").classList.add("hidden");
      document.getElementById("upload-preview").classList.remove("hidden");

      showToast("Foto berhasil diupload", "success");
    } catch (error) {
      console.error("Upload failed:", error);
      showToast(error.message || "Gagal upload foto", "error");

      // Reset to placeholder
      document.getElementById("upload-progress").classList.add("hidden");
      document.getElementById("upload-placeholder").classList.remove("hidden");
    }
  }

  // Ganti method uploadFile di create.js dengan ini:

  async uploadFile(file) {
    const progressBar = document.getElementById("progress-bar");
    const progressText = document.getElementById("progress-text");

    const { uploadImage } = await import("./upload.js");

    return uploadImage(file, (percent) => {
      progressBar.style.width = `${percent}%`;
      progressText.textContent = `${percent}%`;
    });
  }

  removeImage() {
    this.imageUrl = null;
    document.getElementById("image-url").value = "";
    document.getElementById("file-input").value = "";
    document.getElementById("upload-preview").classList.add("hidden");
    document.getElementById("upload-placeholder").classList.remove("hidden");
  }

  async handleSubmit() {
    const form = document.getElementById("note-form");
    const submitBtn = document.getElementById("submit-btn");
    const btnText = document.getElementById("btn-text");
    const btnLoading = document.getElementById("btn-loading");
    const errorMessage = document.getElementById("error-message");

    // Get values
    const title = form.title.value.trim();
    const subject = form.subject.value;
    const description = form.description.value.trim();
    const imageUrl = this.imageUrl;

    // Validate
    if (!imageUrl) {
      errorMessage.textContent = "Foto catatan wajib diupload";
      errorMessage.classList.remove("hidden");
      return;
    }

    if (!title) {
      errorMessage.textContent = "Judul wajib diisi";
      errorMessage.classList.remove("hidden");
      return;
    }

    if (title.length < 3) {
      errorMessage.textContent = "Judul minimal 3 karakter";
      errorMessage.classList.remove("hidden");
      return;
    }

    if (!subject) {
      errorMessage.textContent = "Pilih mata pelajaran";
      errorMessage.classList.remove("hidden");
      return;
    }

    // Show loading
    submitBtn.disabled = true;
    btnText.classList.add("hidden");
    btnLoading.classList.remove("hidden");
    errorMessage.classList.add("hidden");

    try {
      let result;

      if (this.isEdit) {
        // Update existing note
        result = await api.updateNote(this.editNoteId, {
          title,
          subject,
          description: description || null,
          imageUrl,
        });
        showToast("Catatan berhasil diperbarui", "success");
      } else {
        // Create new note
        result = await api.createNote({
          title,
          subject,
          description: description || null,
          imageUrl,
        });
        showToast("Catatan berhasil diupload", "success");
      }

      // Redirect to note detail
      window.location.href = `/pages/note.html?id=${result.note.id}`;
    } catch (error) {
      errorMessage.textContent = error.message || "Gagal menyimpan catatan";
      errorMessage.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      btnText.classList.remove("hidden");
      btnLoading.classList.add("hidden");
    }
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  new CreatePage();
});
