// src/js/upload.js

const UPLOAD_ENDPOINT = "/api/uploadthing";

class ImageUploader {
  constructor() {
    this.uploading = false;
    this.progress = 0;
  }

  async upload(file, onProgress) {
    if (this.uploading) {
      throw new Error("Upload sedang berjalan");
    }

    // Validate file
    if (!file.type.startsWith("image/")) {
      throw new Error("File harus berupa gambar");
    }

    const maxSize = 4 * 1024 * 1024; // 4MB
    if (file.size > maxSize) {
      throw new Error("Ukuran file maksimal 4MB");
    }

    this.uploading = true;
    this.progress = 0;

    try {
      // Get presigned URL from our API
      const presignedRes = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      });

      if (!presignedRes.ok) {
        const error = await presignedRes.json();
        throw new Error(error.error || "Gagal memulai upload");
      }

      const { uploadUrl, fileUrl, fields } = await presignedRes.json();

      // Upload to storage
      const formData = new FormData();

      // Add presigned fields if any
      if (fields) {
        Object.entries(fields).forEach(([key, value]) => {
          formData.append(key, value);
        });
      }

      formData.append("file", file);

      const xhr = new XMLHttpRequest();

      // Progress tracking
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          this.progress = Math.round((e.loaded / e.total) * 100);
          onProgress?.(this.progress);
        }
      });

      // Upload with promise
      const uploadResult = await new Promise((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(fileUrl);
          } else {
            reject(new Error("Upload gagal"));
          }
        };
        xhr.onerror = () => reject(new Error("Upload gagal"));
        xhr.open("POST", uploadUrl);
        xhr.send(formData);
      });

      return uploadResult;
    } finally {
      this.uploading = false;
      this.progress = 0;
    }
  }

  // Simple base64 upload fallback (untuk development/testing)
  async uploadAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Gagal membaca file"));
      reader.readAsDataURL(file);
    });
  }
}

export const uploader = new ImageUploader();

// Compress image before upload
// src/js/upload.js (updated)

export async function compressImage(file, maxWidth = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Scale down if needed
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], file.name, { type: 'image/jpeg' }));
          } else {
            reject(new Error('Failed to compress'));
          }
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
}

export async function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

// Upload function that tries direct upload first, falls back to base64
export async function uploadImage(file, onProgress) {
  // Try direct upload first
  try {
    const formData = new FormData();
    formData.append('file', file);

    return await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress?.(percent);
        }
      });

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const response = JSON.parse(xhr.responseText);
          resolve(response.url);
        } else {
          reject(new Error('Upload failed'));
        }
      };

      xhr.onerror = () => reject(new Error('Network error'));

      xhr.open('POST', '/api/upload/direct');
      xhr.send(formData);
    });
  } catch (error) {
    console.log('Direct upload failed, trying base64...', error);
    
    // Fallback to base64
    onProgress?.(50);
    const base64 = await fileToBase64(file);
    onProgress?.(100);
    
    const response = await fetch('/api/upload/base64', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: base64 })
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const result = await response.json();
    return result.url;
  }
}
