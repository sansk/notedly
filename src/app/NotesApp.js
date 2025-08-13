/**
 * Main Application Class for Notedly
 * Coordinates all components and manages application state
 */

import router from "../managers/Router.js";
import storageManager from "../managers/StorageManager.js";
import themeManager from "../managers/ThemeManager.js";
import Dashboard from "../views/Dashboard.js";
import Editor from "../views/Editor.js";

export class NotesApp {
  constructor() {
    this.currentView = null;
    this.isInitialized = false;

    this.init();
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      // Initialize managers
      await this.initializeManagers();

      // Setup routing
      this.setupRoutes();

      // Initialize theme
      this.initializeTheme();

      // Setup global error handling
      this.setupErrorHandling();

      // Setup keyboard shortcuts
      this.setupGlobalShortcuts();

      // Mark as initialized
      this.isInitialized = true;

      console.log("Notedly application initialized successfully");
    } catch (error) {
      console.error("Failed to initialize application:", error);
      this.showError(
        "Failed to initialize application. Please refresh the page."
      );
    }
  }

  /**
   * Initialize all managers
   */
  async initializeManagers() {
    // Storage manager is already initialized via singleton
    // Theme manager is already initialized via singleton
    // Router is already initialized via singleton

    // Check if storage is available
    if (!storageManager.isStorageAvailable()) {
      throw new Error("LocalStorage is not available");
    }

    // Initialize with dummy data if no notes exist
    const notes = storageManager.getAllNotes();
    if (notes.length === 0) {
      await this.initializeDummyData();
    }
  }

  /**
   * Setup application routes
   */
  setupRoutes() {
    // Dashboard route
    router.addRoute(
      "/",
      async () => {
        return this.showDashboard();
      },
      { showLoading: true }
    );

    // Editor route with note ID
    router.addRoute(
      "/editor/:id",
      async (params) => {
        return this.showEditor(params.id);
      },
      { showLoading: true }
    );

    // New note route
    router.addRoute(
      "/new",
      async () => {
        return this.showEditor();
      },
      { showLoading: true }
    );

    // Set default route
    router.setDefaultRoute("/");

    // Start the router after routes are configured
    router.start();
  }

  /**
   * Initialize theme
   */
  initializeTheme() {
    // Theme manager handles initialization automatically
    // Just ensure the theme is applied
    const currentTheme = themeManager.getCurrentTheme();
    console.log("Current theme:", currentTheme.name);
  }

  /**
   * Setup global error handling
   */
  setupErrorHandling() {
    const isIgnorable = (err) => {
      const msg =
        typeof err === "string"
          ? err
          : err?.message ||
            (typeof err?.toString === "function" ? err.toString() : "");
      if (!msg) return false;
      // Ignore noisy extension/content-script messaging errors unrelated to our app
      return (
        msg.includes("A listener indicated an asynchronous response") ||
        msg.includes("message channel closed before a response was received")
      );
    };

    // Handle unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      if (isIgnorable(event.reason)) {
        event.preventDefault?.();
        return;
      }
      console.error("Unhandled promise rejection:", event.reason);
      this.showError("An unexpected error occurred. Please try again.");
      event.preventDefault();
    });

    // Handle general errors
    window.addEventListener("error", (event) => {
      const err = event.error || event.message;
      if (isIgnorable(err)) {
        event.preventDefault?.();
        return;
      }
      console.error("Global error:", event.error);
      this.showError("An unexpected error occurred. Please refresh the page.");
    });

    // Handle router errors
    window.addEventListener("router:error", (event) => {
      console.error("Router error:", event.detail);
      this.showError(event.detail.message || "Navigation error occurred.");
    });
  }

  /**
   * Setup global keyboard shortcuts
   */
  setupGlobalShortcuts() {
    document.addEventListener("keydown", (event) => {
      // Only handle shortcuts when not in input fields
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "n":
            event.preventDefault();
            this.createNewNote();
            break;
          case "f":
            event.preventDefault();
            this.focusSearch();
            break;
          case "h":
            event.preventDefault();
            router.navigate("/");
            break;
          case ",":
            event.preventDefault();
            this.showSettings();
            break;
        }
      }

      // Theme toggle with T key
      if (event.key === "t" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        themeManager.toggleTheme();
      }
    });
  }

  /**
   * Show dashboard view
   * @returns {Dashboard} Dashboard instance
   */
  async showDashboard() {
    this.destroyCurrentView();

    this.currentView = new Dashboard();
    const appContainer = document.getElementById("app");
    appContainer.innerHTML = "";
    appContainer.appendChild(this.currentView.getElement());

    return this.currentView;
  }

  /**
   * Show editor view
   * @param {string} noteId - Note ID to edit (optional)
   * @returns {Editor} Editor instance
   */
  async showEditor(noteId = null) {
    this.destroyCurrentView();

    this.currentView = new Editor(noteId);

    // Fully initialize; Editor.init will render and mount if needed,
    // then perform post-mount initialization internally.
    await this.currentView.init();

    return this.currentView;
  }

  /**
   * Destroy current view
   */
  destroyCurrentView() {
    if (this.currentView && typeof this.currentView.destroy === "function") {
      this.currentView.destroy();
    }
    this.currentView = null;
  }

  /**
   * Create new note
   */
  createNewNote() {
    router.navigate("/new");
  }

  /**
   * Focus search bar
   */
  focusSearch() {
    const searchInput = document.querySelector(
      'input[type="text"][placeholder*="Search"]'
    );
    if (searchInput) {
      searchInput.focus();
    }
  }

  /**
   * Show settings (placeholder)
   */
  showSettings() {
    // This would open a settings modal
    console.log("Settings not implemented yet");
  }

  /**
   * Initialize dummy data
   */
  async initializeDummyData() {
    const { DummyData } = await import("../data/DummyData.js");
    const { Note } = await import("../models/Note.js");
    const dummyNotes = DummyData.generateNotes();

    dummyNotes.forEach((noteData) => {
      const note = new Note(noteData);
      storageManager.saveNote(note);
    });

    console.log(`Initialized with ${dummyNotes.length} dummy notes`);
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Create a simple error notification
    const notification = document.createElement("div");
    notification.className = [
      "fixed",
      "top-4",
      "right-4",
      "bg-red-500",
      "text-white",
      "px-4",
      "py-2",
      "rounded-lg",
      "shadow-lg",
      "z-50",
      "max-w-sm",
    ].join(" ");
    notification.textContent = message;

    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 5000);
  }

  /**
   * Show success message
   * @param {string} message - Success message
   */
  showSuccess(message) {
    // Create a simple success notification
    const notification = document.createElement("div");
    notification.className = [
      "fixed",
      "top-4",
      "right-4",
      "bg-green-500",
      "text-white",
      "px-4",
      "py-2",
      "rounded-lg",
      "shadow-lg",
      "z-50",
      "max-w-sm",
    ].join(" ");
    notification.textContent = message;

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  /**
   * Get application statistics
   * @returns {Object} Application statistics
   */
  getStats() {
    return {
      isInitialized: this.isInitialized,
      currentView: this.currentView ? this.currentView.constructor.name : null,
      currentRoute: router.getCurrentRoute(),
      theme: themeManager.getCurrentTheme(),
      storage: storageManager.getStorageStats(),
    };
  }

  /**
   * Export application data
   * @returns {string} JSON string of all data
   */
  exportData() {
    return storageManager.exportData();
  }

  /**
   * Import application data
   * @param {string} jsonData - JSON data to import
   * @returns {boolean} Success status
   */
  importData(jsonData) {
    const success = storageManager.importData(jsonData);
    if (success) {
      // Refresh current view
      const currentRoute = router.getCurrentRoute();
      if (currentRoute) {
        router.navigate(currentRoute.path, {}, true); // Replace current route
      }
      this.showSuccess("Data imported successfully");
    } else {
      this.showError("Failed to import data");
    }
    return success;
  }

  /**
   * Reset application data
   */
  resetData() {
    const success = storageManager.clearAll();
    if (success) {
      // Redirect to dashboard
      router.navigate("/");
      this.showSuccess("Application data reset successfully");
    } else {
      this.showError("Failed to reset data");
    }
    return success;
  }

  /**
   * Destroy the application
   */
  destroy() {
    this.destroyCurrentView();
    router.destroy();

    // Remove global event listeners
    document.removeEventListener("keydown", this.setupGlobalShortcuts);
    window.removeEventListener("unhandledrejection", this.setupErrorHandling);
    window.removeEventListener("error", this.setupErrorHandling);

    this.isInitialized = false;
  }
}

// Create singleton instance
const notesApp = new NotesApp();

// Make it globally available for debugging
window.NotesApp = notesApp;

export default notesApp;
