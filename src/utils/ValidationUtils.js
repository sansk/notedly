/**
 * Validation Utilities for Notedly Application
 * Provides common validation functions used across the application
 */

export class ValidationUtils {
  /**
   * Validate email format
   * @param {string} email
   * @returns {boolean}
   */
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate hex color format
   * @param {string} color
   * @returns {boolean}
   */
  static isValidHexColor(color) {
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexColorRegex.test(color);
  }

  /**
   * Validate ISO date string
   * @param {string} dateString
   * @returns {boolean}
   */
  static isValidISODate(dateString) {
    if (typeof dateString !== "string") return false;
    const date = new Date(dateString);
    return (
      date instanceof Date && !isNaN(date) && date.toISOString() === dateString
    );
  }

  /**
   * Sanitize HTML content to prevent XSS
   * @param {string} html
   * @returns {string}
   */
  static sanitizeHTML(html) {
    const div = document.createElement("div");
    div.textContent = html;
    return div.innerHTML;
  }

  /**
   * Validate note title
   * @param {string} title
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateNoteTitle(title) {
    if (!title || typeof title !== "string") {
      return {
        isValid: false,
        error: "Title is required and must be a string",
      };
    }

    if (title.trim().length === 0) {
      return { isValid: false, error: "Title cannot be empty" };
    }

    if (title.length > 200) {
      return { isValid: false, error: "Title cannot exceed 200 characters" };
    }

    return { isValid: true };
  }

  /**
   * Validate note content
   * @param {string} content
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateNoteContent(content) {
    if (typeof content !== "string") {
      return { isValid: false, error: "Content must be a string" };
    }

    // Allow empty content
    if (content.length > 1000000) {
      // 1MB limit
      return { isValid: false, error: "Content cannot exceed 1MB" };
    }

    return { isValid: true };
  }

  /**
   * Validate editor type
   * @param {string} editorType
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateEditorType(editorType) {
    const validTypes = ["markdown", "block", "richtext"];

    if (!validTypes.includes(editorType)) {
      return {
        isValid: false,
        error: `Editor type must be one of: ${validTypes.join(", ")}`,
      };
    }

    return { isValid: true };
  }

  /**
   * Validate category
   * @param {string} category
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateCategory(category) {
    const validCategories = ["work", "personal", "ideas", "research"];

    if (!validCategories.includes(category)) {
      return {
        isValid: false,
        error: `Category must be one of: ${validCategories.join(", ")}`,
      };
    }

    return { isValid: true };
  }

  /**
   * Validate tags array
   * @param {Array} tags
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateTags(tags) {
    if (!Array.isArray(tags)) {
      return { isValid: false, error: "Tags must be an array" };
    }

    for (let i = 0; i < tags.length; i++) {
      const tag = tags[i];
      if (typeof tag !== "string") {
        return { isValid: false, error: "All tags must be strings" };
      }

      if (tag.trim().length === 0) {
        return { isValid: false, error: "Tags cannot be empty" };
      }

      if (tag.length > 50) {
        return { isValid: false, error: "Tags cannot exceed 50 characters" };
      }
    }

    if (tags.length > 20) {
      return { isValid: false, error: "Cannot have more than 20 tags" };
    }

    return { isValid: true };
  }

  /**
   * Validate search query
   * @param {string} query
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateSearchQuery(query) {
    if (typeof query !== "string") {
      return { isValid: false, error: "Search query must be a string" };
    }

    if (query.length > 500) {
      return {
        isValid: false,
        error: "Search query cannot exceed 500 characters",
      };
    }

    return { isValid: true };
  }

  /**
   * Validate file size for image uploads
   * @param {number} sizeInBytes
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateFileSize(sizeInBytes) {
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (typeof sizeInBytes !== "number" || sizeInBytes < 0) {
      return { isValid: false, error: "Invalid file size" };
    }

    if (sizeInBytes > maxSize) {
      return { isValid: false, error: "File size cannot exceed 5MB" };
    }

    return { isValid: true };
  }

  /**
   * Validate image file type
   * @param {string} mimeType
   * @returns {Object} { isValid: boolean, error?: string }
   */
  static validateImageType(mimeType) {
    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (!validTypes.includes(mimeType)) {
      return {
        isValid: false,
        error: "Only JPEG, PNG, GIF, and WebP images are allowed",
      };
    }

    return { isValid: true };
  }

  /**
   * Clean and normalize tag input
   * @param {string} tag
   * @returns {string}
   */
  static normalizeTag(tag) {
    return tag.trim().toLowerCase().replace(/\s+/g, "-");
  }

  /**
   * Clean and truncate title
   * @param {string} title
   * @param {number} maxLength
   * @returns {string}
   */
  static cleanTitle(title, maxLength = 200) {
    if (typeof title !== "string") return "Untitled Note";

    const cleaned = title.trim().replace(/\s+/g, " ");
    return cleaned.length > maxLength
      ? cleaned.substring(0, maxLength).trim() + "..."
      : cleaned;
  }

  /**
   * Validate complete note object
   * @param {Object} noteData
   * @returns {Object} { isValid: boolean, errors: Array }
   */
  static validateNote(noteData) {
    const errors = [];

    // Validate title
    const titleValidation = this.validateNoteTitle(noteData.title);
    if (!titleValidation.isValid) {
      errors.push(titleValidation.error);
    }

    // Validate content
    const contentValidation = this.validateNoteContent(noteData.content);
    if (!contentValidation.isValid) {
      errors.push(contentValidation.error);
    }

    // Validate editor type
    if (noteData.editorType) {
      const editorValidation = this.validateEditorType(noteData.editorType);
      if (!editorValidation.isValid) {
        errors.push(editorValidation.error);
      }
    }

    // Validate category
    if (noteData.category) {
      const categoryValidation = this.validateCategory(noteData.category);
      if (!categoryValidation.isValid) {
        errors.push(categoryValidation.error);
      }
    }

    // Validate tags
    if (noteData.tags) {
      const tagsValidation = this.validateTags(noteData.tags);
      if (!tagsValidation.isValid) {
        errors.push(tagsValidation.error);
      }
    }

    // Validate color
    if (noteData.color && !this.isValidHexColor(noteData.color)) {
      errors.push("Color must be a valid hex color code");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export default ValidationUtils;
