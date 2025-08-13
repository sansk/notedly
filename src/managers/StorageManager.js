/**
 * Storage Manager for Notedly Application
 * Handles all localStorage operations with error handling and data validation
 */

import Note from "../models/Note.js";

export class StorageManager {
  constructor() {
    this.STORAGE_KEYS = {
      NOTES: "notedly_notes",
      SETTINGS: "notedly_settings",
      BACKUP: "notedly_backup",
      LAST_BACKUP: "notedly_last_backup",
    };

    this.DEFAULT_SETTINGS = {
      theme: "light",
      defaultCategory: "personal",
      defaultEditorType: "markdown",
      autoSave: true,
      autoSaveInterval: 30000, // 30 seconds
      showPreview: true,
      sortBy: "updatedAt",
      sortOrder: "desc",
    };

    // Initialize storage if needed
    this.initializeStorage();
  }

  /**
   * Initialize storage with default values if empty
   */
  initializeStorage() {
    try {
      if (!this.getItem(this.STORAGE_KEYS.NOTES)) {
        this.setItem(this.STORAGE_KEYS.NOTES, []);
      }

      if (!this.getItem(this.STORAGE_KEYS.SETTINGS)) {
        this.setItem(this.STORAGE_KEYS.SETTINGS, this.DEFAULT_SETTINGS);
      }
    } catch (error) {
      console.error("Failed to initialize storage:", error);
    }
  }

  /**
   * Check if localStorage is available
   * @returns {boolean}
   */
  isStorageAvailable() {
    try {
      const test = "__storage_test__";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get item from localStorage with error handling
   * @param {string} key
   * @returns {any} Parsed data or null
   */
  getItem(key) {
    try {
      if (!this.isStorageAvailable()) {
        throw new Error("localStorage is not available");
      }

      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Failed to get item ${key}:`, error);
      return null;
    }
  }

  /**
   * Set item in localStorage with error handling
   * @param {string} key
   * @param {any} value
   * @returns {boolean} Success status
   */
  setItem(key, value) {
    try {
      if (!this.isStorageAvailable()) {
        throw new Error("localStorage is not available");
      }

      const serialized = JSON.stringify(value);

      // Check storage quota
      if (this.getStorageSize() + serialized.length > this.getStorageQuota()) {
        throw new Error("Storage quota exceeded");
      }

      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`Failed to set item ${key}:`, error);
      return false;
    }
  }

  /**
   * Remove item from localStorage
   * @param {string} key
   * @returns {boolean} Success status
   */
  removeItem(key) {
    try {
      if (!this.isStorageAvailable()) {
        throw new Error("localStorage is not available");
      }

      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Failed to remove item ${key}:`, error);
      return false;
    }
  }

  /**
   * Clear all application data
   * @returns {boolean} Success status
   */
  clearAll() {
    try {
      Object.values(this.STORAGE_KEYS).forEach((key) => {
        this.removeItem(key);
      });
      this.initializeStorage();
      return true;
    } catch (error) {
      console.error("Failed to clear storage:", error);
      return false;
    }
  }

  /**
   * Get all notes from storage
   * @returns {Array<Note>} Array of Note instances
   */
  getAllNotes() {
    try {
      const notesData = this.getItem(this.STORAGE_KEYS.NOTES) || [];
      return notesData.map((noteData) => Note.fromJSON(noteData));
    } catch (error) {
      console.error("Failed to get notes:", error);
      return [];
    }
  }

  /**
   * Get a specific note by ID
   * @param {string} id
   * @returns {Note|null} Note instance or null
   */
  getNote(id) {
    try {
      const notes = this.getAllNotes();
      return notes.find((note) => note.id === id) || null;
    } catch (error) {
      console.error(`Failed to get note ${id}:`, error);
      return null;
    }
  }

  /**
   * Save a note to storage
   * @param {Note} note
   * @returns {boolean} Success status
   */
  saveNote(note) {
    try {
      if (!(note instanceof Note)) {
        throw new Error("Invalid note object");
      }

      const notes = this.getAllNotes();
      const existingIndex = notes.findIndex((n) => n.id === note.id);

      if (existingIndex >= 0) {
        // Update existing note
        notes[existingIndex] = note;
      } else {
        // Add new note
        notes.push(note);
      }

      const notesData = notes.map((n) => n.toJSON());
      return this.setItem(this.STORAGE_KEYS.NOTES, notesData);
    } catch (error) {
      console.error("Failed to save note:", error);
      return false;
    }
  }

  /**
   * Delete a note from storage
   * @param {string} id
   * @returns {boolean} Success status
   */
  deleteNote(id) {
    try {
      const notes = this.getAllNotes();
      const filteredNotes = notes.filter((note) => note.id !== id);

      if (filteredNotes.length === notes.length) {
        // Note not found
        return false;
      }

      const notesData = filteredNotes.map((n) => n.toJSON());
      return this.setItem(this.STORAGE_KEYS.NOTES, notesData);
    } catch (error) {
      console.error(`Failed to delete note ${id}:`, error);
      return false;
    }
  }

  /**
   * Get notes by category
   * @param {string} category
   * @returns {Array<Note>} Filtered notes
   */
  getNotesByCategory(category) {
    try {
      const notes = this.getAllNotes();
      return notes.filter((note) => note.category === category);
    } catch (error) {
      console.error(`Failed to get notes by category ${category}:`, error);
      return [];
    }
  }

  /**
   * Get favorite notes
   * @returns {Array<Note>} Favorite notes
   */
  getFavoriteNotes() {
    try {
      const notes = this.getAllNotes();
      return notes.filter((note) => note.isFavorite);
    } catch (error) {
      console.error("Failed to get favorite notes:", error);
      return [];
    }
  }

  /**
   * Get archived notes
   * @returns {Array<Note>} Archived notes
   */
  getArchivedNotes() {
    try {
      const notes = this.getAllNotes();
      return notes.filter((note) => note.isArchived);
    } catch (error) {
      console.error("Failed to get archived notes:", error);
      return [];
    }
  }

  /**
   * Search notes by query
   * @param {string} query
   * @returns {Array<Note>} Matching notes
   */
  searchNotes(query) {
    try {
      if (!query || typeof query !== "string") {
        return this.getAllNotes();
      }

      const notes = this.getAllNotes();
      const searchTerm = query.toLowerCase().trim();

      return notes.filter((note) => {
        return (
          note.title.toLowerCase().includes(searchTerm) ||
          note.content.toLowerCase().includes(searchTerm) ||
          note.tags.some((tag) => tag.toLowerCase().includes(searchTerm)) ||
          note.category.toLowerCase().includes(searchTerm)
        );
      });
    } catch (error) {
      console.error("Failed to search notes:", error);
      return [];
    }
  }

  /**
   * Get application settings
   * @returns {Object} Settings object
   */
  getSettings() {
    try {
      const settings = this.getItem(this.STORAGE_KEYS.SETTINGS);
      return { ...this.DEFAULT_SETTINGS, ...settings };
    } catch (error) {
      console.error("Failed to get settings:", error);
      return this.DEFAULT_SETTINGS;
    }
  }

  /**
   * Save application settings
   * @param {Object} settings
   * @returns {boolean} Success status
   */
  saveSettings(settings) {
    try {
      const currentSettings = this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      return this.setItem(this.STORAGE_KEYS.SETTINGS, updatedSettings);
    } catch (error) {
      console.error("Failed to save settings:", error);
      return false;
    }
  }

  /**
   * Create a backup of all data
   * @returns {Object|null} Backup data or null
   */
  createBackup() {
    try {
      const backup = {
        notes: this.getItem(this.STORAGE_KEYS.NOTES) || [],
        settings:
          this.getItem(this.STORAGE_KEYS.SETTINGS) || this.DEFAULT_SETTINGS,
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      };

      // Save backup to storage
      this.setItem(this.STORAGE_KEYS.BACKUP, backup);
      this.setItem(this.STORAGE_KEYS.LAST_BACKUP, backup.timestamp);

      return backup;
    } catch (error) {
      console.error("Failed to create backup:", error);
      return null;
    }
  }

  /**
   * Restore data from backup
   * @param {Object} backupData
   * @returns {boolean} Success status
   */
  restoreFromBackup(backupData) {
    try {
      if (!backupData || typeof backupData !== "object") {
        throw new Error("Invalid backup data");
      }

      // Validate backup structure
      if (!Array.isArray(backupData.notes)) {
        throw new Error("Invalid notes data in backup");
      }

      // Restore notes
      if (backupData.notes.length > 0) {
        this.setItem(this.STORAGE_KEYS.NOTES, backupData.notes);
      }

      // Restore settings
      if (backupData.settings) {
        this.setItem(this.STORAGE_KEYS.SETTINGS, backupData.settings);
      }

      return true;
    } catch (error) {
      console.error("Failed to restore from backup:", error);
      return false;
    }
  }

  /**
   * Get storage usage statistics
   * @returns {Object} Storage statistics
   */
  getStorageStats() {
    try {
      const notes = this.getAllNotes();
      const totalSize = this.getStorageSize();
      const quota = this.getStorageQuota();

      return {
        totalNotes: notes.length,
        favoriteNotes: notes.filter((n) => n.isFavorite).length,
        archivedNotes: notes.filter((n) => n.isArchived).length,
        categories: [...new Set(notes.map((n) => n.category))],
        totalTags: [...new Set(notes.flatMap((n) => n.tags))].length,
        storageUsed: totalSize,
        storageQuota: quota,
        storagePercentage: Math.round((totalSize / quota) * 100),
        lastBackup: this.getItem(this.STORAGE_KEYS.LAST_BACKUP),
      };
    } catch (error) {
      console.error("Failed to get storage stats:", error);
      return {
        totalNotes: 0,
        favoriteNotes: 0,
        archivedNotes: 0,
        categories: [],
        totalTags: 0,
        storageUsed: 0,
        storageQuota: 0,
        storagePercentage: 0,
        lastBackup: null,
      };
    }
  }

  /**
   * Get current storage size in bytes
   * @returns {number} Storage size
   */
  getStorageSize() {
    try {
      let total = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length + key.length;
        }
      }
      return total;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get storage quota (approximate)
   * @returns {number} Storage quota in bytes
   */
  getStorageQuota() {
    // Most browsers have a 5-10MB limit for localStorage
    // We'll use 5MB as a conservative estimate
    return 5 * 1024 * 1024; // 5MB
  }

  /**
   * Export all data as JSON
   * @returns {string} JSON string of all data
   */
  exportData() {
    try {
      const exportData = {
        notes: this.getItem(this.STORAGE_KEYS.NOTES) || [],
        settings:
          this.getItem(this.STORAGE_KEYS.SETTINGS) || this.DEFAULT_SETTINGS,
        exportDate: new Date().toISOString(),
        version: "1.0.0",
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error("Failed to export data:", error);
      return null;
    }
  }

  /**
   * Import data from JSON string
   * @param {string} jsonData
   * @returns {boolean} Success status
   */
  importData(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      return this.restoreFromBackup(data);
    } catch (error) {
      console.error("Failed to import data:", error);
      return false;
    }
  }
}

// Create singleton instance
const storageManager = new StorageManager();

export default storageManager;
