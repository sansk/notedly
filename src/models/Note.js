/**
 * Note Model - Core data structure for Notedly application
 * Handles note creation, validation, and data management
 */

export class Note {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.title = data.title || "Untitled Note";
    this.content = data.content || "";
    this.editorType = data.editorType || "markdown";
    this.category = data.category || "personal";
    this.tags = Array.isArray(data.tags) ? data.tags : [];
    this.images = Array.isArray(data.images) ? data.images : [];
    this.isFavorite = Boolean(data.isFavorite);
    this.isArchived = Boolean(data.isArchived);
    this.color = data.color || "#ffffff";
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();

    this.validate();
  }

  /**
   * Generate a unique ID for the note
   * @returns {string} Unique identifier
   */
  generateId() {
    return "note_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Validate note data
   * @throws {Error} If validation fails
   */
  validate() {
    if (!this.title || typeof this.title !== "string") {
      throw new Error("Note title must be a non-empty string");
    }

    if (typeof this.content !== "string") {
      throw new Error("Note content must be a string");
    }

    const validEditorTypes = ["markdown", "block", "richtext"];
    if (!validEditorTypes.includes(this.editorType)) {
      throw new Error(
        `Editor type must be one of: ${validEditorTypes.join(", ")}`
      );
    }

    const validCategories = ["work", "personal", "ideas", "research"];
    if (!validCategories.includes(this.category)) {
      throw new Error(`Category must be one of: ${validCategories.join(", ")}`);
    }

    if (!Array.isArray(this.tags)) {
      throw new Error("Tags must be an array");
    }

    if (!Array.isArray(this.images)) {
      throw new Error("Images must be an array");
    }

    // Validate color format (hex color)
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexColorRegex.test(this.color)) {
      throw new Error("Color must be a valid hex color code");
    }

    // Validate ISO date strings
    if (!this.isValidISODate(this.createdAt)) {
      throw new Error("Created date must be a valid ISO date string");
    }

    if (!this.isValidISODate(this.updatedAt)) {
      throw new Error("Updated date must be a valid ISO date string");
    }
  }

  /**
   * Check if a string is a valid ISO date
   * @param {string} dateString
   * @returns {boolean}
   */
  isValidISODate(dateString) {
    const date = new Date(dateString);
    return (
      date instanceof Date && !isNaN(date) && date.toISOString() === dateString
    );
  }

  /**
   * Update the note with new data
   * @param {Object} updates - Object containing fields to update
   * @returns {Note} Updated note instance
   */
  update(updates) {
    const allowedFields = [
      "title",
      "content",
      "editorType",
      "category",
      "tags",
      "images",
      "isFavorite",
      "isArchived",
      "color",
    ];

    // Apply updates only to allowed fields
    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key)) {
        this[key] = updates[key];
      }
    });

    // Always update the updatedAt timestamp
    this.updatedAt = new Date().toISOString();

    // Re-validate after updates
    this.validate();

    return this;
  }

  /**
   * Get a preview of the note content (first 100 characters)
   * @returns {string} Content preview
   */
  getPreview() {
    if (!this.content) return "No content";

    // Remove markdown formatting for preview
    const plainText = this.content
      .replace(/[#*_`~]/g, "") // Remove markdown symbols
      .replace(/\n+/g, " ") // Replace newlines with spaces
      .trim();

    return plainText.length > 100
      ? plainText.substring(0, 100) + "..."
      : plainText;
  }

  /**
   * Get word count of the note content
   * @returns {number} Word count
   */
  getWordCount() {
    if (!this.content) return 0;

    return this.content
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
  }

  /**
   * Get estimated reading time in minutes
   * @returns {number} Reading time in minutes
   */
  getReadingTime() {
    const wordsPerMinute = 200; // Average reading speed
    const wordCount = this.getWordCount();
    return Math.ceil(wordCount / wordsPerMinute) || 1;
  }

  /**
   * Add a tag to the note
   * @param {string} tag - Tag to add
   * @returns {Note} Note instance
   */
  addTag(tag) {
    if (typeof tag !== "string" || !tag.trim()) {
      throw new Error("Tag must be a non-empty string");
    }

    const normalizedTag = tag.trim().toLowerCase();
    if (!this.tags.includes(normalizedTag)) {
      this.tags.push(normalizedTag);
      this.updatedAt = new Date().toISOString();
    }

    return this;
  }

  /**
   * Remove a tag from the note
   * @param {string} tag - Tag to remove
   * @returns {Note} Note instance
   */
  removeTag(tag) {
    const normalizedTag = tag.trim().toLowerCase();
    const index = this.tags.indexOf(normalizedTag);

    if (index > -1) {
      this.tags.splice(index, 1);
      this.updatedAt = new Date().toISOString();
    }

    return this;
  }

  /**
   * Toggle favorite status
   * @returns {Note} Note instance
   */
  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * Toggle archive status
   * @returns {Note} Note instance
   */
  toggleArchive() {
    this.isArchived = !this.isArchived;
    this.updatedAt = new Date().toISOString();
    return this;
  }

  /**
   * Convert note to JSON for storage
   * @returns {Object} JSON representation
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      editorType: this.editorType,
      category: this.category,
      tags: [...this.tags],
      images: [...this.images],
      isFavorite: this.isFavorite,
      isArchived: this.isArchived,
      color: this.color,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Create a Note instance from JSON data
   * @param {Object} json - JSON data
   * @returns {Note} Note instance
   */
  static fromJSON(json) {
    return new Note(json);
  }

  /**
   * Create a copy of the note
   * @returns {Note} Cloned note with new ID
   */
  clone() {
    const clonedData = { ...this.toJSON() };
    delete clonedData.id; // Remove ID so a new one is generated
    clonedData.title = `${this.title} (Copy)`;
    return new Note(clonedData);
  }
}

export default Note;
