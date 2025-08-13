# Notedly - Step-by-Step Implementation Guide

## Table of Contents

1. [Project Setup](#1-project-setup)
2. [Core Architecture](#2-core-architecture)
3. [Data Layer](#3-data-layer)
4. [UI Components](#4-ui-components)
5. [Views and Controllers](#5-views-and-controllers)
6. [Editor Integration](#6-editor-integration)
7. [Advanced Features](#7-advanced-features)
8. [Testing and Optimization](#8-testing-and-optimization)
9. [Deployment](#9-deployment)

---

## 1. Project Setup

### 1.1 Initialize Project Structure

**Step 1: Create Project Directory**

```bash
mkdir notedly
cd notedly
```

**Step 2: Initialize Package Manager**

```bash
npm init -y
```

**Step 3: Install Development Dependencies**

```bash
# Build tools
npm install --save-dev vite

# CSS Framework and Processing
npm install --save-dev tailwindcss postcss autoprefixer

# Initialize TailwindCSS
npx tailwindcss init -p
```

**Step 4: Install Runtime Dependencies**

```bash
# Markdown Editor
npm install easymde

# Block Editor
npm install @editorjs/editorjs @editorjs/header @editorjs/list @editorjs/quote @editorjs/checklist @editorjs/table @editorjs/delimiter @editorjs/inline-code @editorjs/marker @editorjs/underline @editorjs/code
```

### 1.2 Configure Build Tools

**Step 1: Update `package.json` Scripts**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

**Step 2: Configure Vite (`vite.config.js`)**

```javascript
import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: "./index.html",
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
```

**Step 3: Configure TailwindCSS (`tailwind.config.js`)**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
};
```

### 1.3 Create Project Structure

**Step 1: Create Directory Structure**

```bash
mkdir -p src/{app,models,managers,views,components,editors,utils,data}
mkdir -p public
```

**Step 2: Create Entry Files**

**`index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Notedly - Smart Note Taking</title>
    <meta
      name="description"
      content="A modern, feature-rich note-taking application"
    />
  </head>
  <body class="bg-gray-50 dark:bg-gray-900">
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

**`src/style.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* EasyMDE Styles */
@import "easymde/dist/easymde.min.css";

/* Custom styles for dark mode and editor integration */
.dark .EasyMDEContainer {
  @apply bg-gray-800 border-gray-700;
}

.dark .CodeMirror {
  @apply bg-gray-800 text-white;
}

.dark .editor-preview {
  @apply bg-gray-800 text-white;
}

/* Custom component styles */
.note-card {
  transition: all 0.2s ease-in-out;
}

.note-card:hover {
  transform: translateY(-2px);
}

/* Search highlighting */
.highlight {
  @apply bg-yellow-200 dark:bg-yellow-800 px-1 rounded;
}

/* Loading animations */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
```

---

## 2. Core Architecture

### 2.1 Application Entry Point

**Step 1: Create Main Application File (`src/main.js`)**

```javascript
/**
 * Main entry point for Notedly Application
 * Initializes the application and starts the router
 */

import "./style.css";
import notesApp from "./app/NotesApp.js";

// Initialize the application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Starting Notedly application...");
  console.log("✅ Notedly application started successfully");
});

// Handle app visibility changes for performance optimization
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    console.log("📱 App hidden - pausing non-essential operations");
  } else {
    console.log("📱 App visible - resuming operations");
  }
});

// Handle online/offline status
window.addEventListener("online", () => {
  console.log("🌐 App is online");
});

window.addEventListener("offline", () => {
  console.log("📴 App is offline");
});

// Global error handler for unhandled errors
window.addEventListener("error", (event) => {
  const message =
    typeof event.message === "string"
      ? event.message
      : event.error?.message || "";

  const ignorable =
    message.includes("A listener indicated an asynchronous response") ||
    message.includes("message channel closed before a response was received");

  if (ignorable) {
    event.preventDefault?.();
    return;
  }
  console.error("💥 Global error caught:", event.error);
});

// Global handler for unhandled promise rejections
window.addEventListener("unhandledrejection", (event) => {
  const message =
    typeof event.reason === "string"
      ? event.reason
      : event.reason?.message || "";

  const ignorable =
    message.includes("A listener indicated an asynchronous response") ||
    message.includes("message channel closed before a response was received");

  if (ignorable) {
    event.preventDefault?.();
    return;
  }
  console.error("💥 Unhandled promise rejection:", event.reason);
});
```

### 2.2 Router Implementation

**Step 1: Create Router (`src/managers/Router.js`)**

```javascript
/**
 * Router for Notedly Application
 * Handles client-side routing and navigation between views
 */

export class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.currentView = null;
    this.defaultRoute = "/";

    // Bind methods to preserve context
    this.handlePopState = this.handlePopState.bind(this);
    this.handleHashChange = this.handleHashChange.bind(this);

    // Initialize router
    this.init();
  }

  /**
   * Initialize the router
   */
  init() {
    // Listen for browser navigation events
    window.addEventListener("popstate", this.handlePopState);
    window.addEventListener("hashchange", this.handleHashChange);
  }

  /**
   * Start the router after routes have been added
   */
  start() {
    this.handleInitialRoute();
  }

  /**
   * Register a route with its handler
   * @param {string} path - Route path (e.g., '/', '/editor/:id')
   * @param {Function} handler - Route handler function
   * @param {Object} options - Route options
   */
  addRoute(path, handler, options = {}) {
    const route = {
      path,
      handler,
      options,
      regex: this.pathToRegex(path),
      paramNames: this.extractParamNames(path),
    };

    this.routes.set(path, route);
  }

  /**
   * Convert path pattern to regex
   * @param {string} path
   * @returns {RegExp}
   */
  pathToRegex(path) {
    const regexPath = path
      .replace(/\//g, "\\/")
      .replace(/:([^\/]+)/g, "([^/]+)")
      .replace(/\*/g, ".*");

    return new RegExp(`^${regexPath}$`);
  }

  /**
   * Extract parameter names from path
   * @param {string} path
   * @returns {Array<string>}
   */
  extractParamNames(path) {
    const matches = path.match(/:([^\/]+)/g);
    return matches ? matches.map((match) => match.slice(1)) : [];
  }

  /**
   * Navigate to a specific route
   * @param {string} path - Target path
   * @param {Object} state - State object to pass
   * @param {boolean} replace - Whether to replace current history entry
   */
  navigate(path, state = {}, replace = false) {
    try {
      const normalizedPath = this.normalizePath(path);

      if (replace) {
        history.replaceState(state, "", normalizedPath);
      } else {
        history.pushState(state, "", normalizedPath);
      }

      this.handleRoute(normalizedPath, state);
    } catch (error) {
      console.error("Navigation failed:", error);
      this.handleError(error);
    }
  }

  /**
   * Handle route matching and execution
   * @param {string} path - Current path
   * @param {Object} state - State object
   */
  handleRoute(path, state = {}) {
    try {
      const normalizedPath = this.normalizePath(path);
      let matchedRoute = null;
      let params = {};

      // Find matching route
      for (const [routePath, route] of this.routes) {
        const match = normalizedPath.match(route.regex);
        if (match) {
          matchedRoute = route;

          // Extract parameters
          if (route.paramNames.length > 0) {
            route.paramNames.forEach((paramName, index) => {
              params[paramName] = match[index + 1];
            });
          }
          break;
        }
      }

      // Handle matched route
      if (matchedRoute) {
        this.executeRoute(matchedRoute, params, state);
      } else {
        this.handleNotFound(normalizedPath);
      }
    } catch (error) {
      console.error("Route handling failed:", error);
      this.handleError(error);
    }
  }

  /**
   * Execute a matched route
   * @param {Object} route - Matched route object
   * @param {Object} params - Route parameters
   * @param {Object} state - State object
   */
  async executeRoute(route, params, state) {
    try {
      this.currentRoute = {
        path: route.path,
        params,
        state,
        options: route.options,
      };

      if (route.options.showLoading) {
        this.showLoading();
      }

      const result = await route.handler(params, state);

      if (result && typeof result === "object" && result.destroy) {
        this.currentView = result;
      }

      if (route.options.showLoading) {
        this.hideLoading();
      }

      this.emitRouteChange(route.path, params, state);
    } catch (error) {
      console.error("Route execution failed:", error);
      this.handleError(error);
    }
  }

  /**
   * Handle browser back/forward navigation
   * @param {PopStateEvent} event
   */
  handlePopState(event) {
    const path = window.location.pathname + window.location.search;
    this.handleRoute(path, event.state || {});
  }

  /**
   * Handle initial route on page load
   */
  handleInitialRoute() {
    const path = window.location.pathname + window.location.search;
    const state = history.state || {};

    if (path === "/" && this.defaultRoute !== "/") {
      this.replace(this.defaultRoute);
    } else {
      this.handleRoute(path, state);
    }
  }

  /**
   * Normalize path by removing trailing slashes and ensuring leading slash
   * @param {string} path
   * @returns {string}
   */
  normalizePath(path) {
    if (!path || path === "/") return "/";

    if (!path.startsWith("/")) {
      path = "/" + path;
    }

    if (path.length > 1 && path.endsWith("/")) {
      path = path.slice(0, -1);
    }

    return path;
  }

  /**
   * Set default route
   * @param {string} path
   */
  setDefaultRoute(path) {
    this.defaultRoute = this.normalizePath(path);
  }

  /**
   * Show loading indicator
   */
  showLoading() {
    window.dispatchEvent(
      new CustomEvent("router:loading", { detail: { loading: true } })
    );
  }

  /**
   * Hide loading indicator
   */
  hideLoading() {
    window.dispatchEvent(
      new CustomEvent("router:loading", { detail: { loading: false } })
    );
  }

  /**
   * Emit route change event
   * @param {string} path
   * @param {Object} params
   * @param {Object} state
   */
  emitRouteChange(path, params, state) {
    window.dispatchEvent(
      new CustomEvent("router:change", {
        detail: { path, params, state },
      })
    );
  }

  /**
   * Handle routing errors
   * @param {Error} error
   */
  handleError(error) {
    console.error("Router error:", error);
  }

  /**
   * Handle 404 - route not found
   * @param {string} path
   */
  handleNotFound(path) {
    console.warn(`Route not found: ${path}`);
    if (path !== this.defaultRoute) {
      this.replace(this.defaultRoute);
    }
  }

  /**
   * Get current route information
   * @returns {Object|null}
   */
  getCurrentRoute() {
    return this.currentRoute;
  }

  /**
   * Replace current route
   * @param {string} path - Target path
   * @param {Object} state - State object
   */
  replace(path, state = {}) {
    this.navigate(path, state, true);
  }

  /**
   * Go back in history
   */
  back() {
    history.back();
  }

  /**
   * Go forward in history
   */
  forward() {
    history.forward();
  }

  /**
   * Destroy the router
   */
  destroy() {
    window.removeEventListener("popstate", this.handlePopState);
    window.removeEventListener("hashchange", this.handleHashChange);
    this.routes.clear();
    this.currentRoute = null;
  }
}

// Create singleton instance
const router = new Router();

export default router;
```

---

## 3. Data Layer

### 3.1 Note Model

**Step 1: Create Note Model (`src/models/Note.js`)**

```javascript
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

    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key)) {
        this[key] = updates[key];
      }
    });

    this.updatedAt = new Date().toISOString();
    this.validate();

    return this;
  }

  /**
   * Get a preview of the note content (first 100 characters)
   * @returns {string} Content preview
   */
  getPreview() {
    if (!this.content) return "No content";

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
    delete clonedData.id;
    clonedData.title = `${this.title} (Copy)`;
    return new Note(clonedData);
  }
}

export default Note;
```

### 3.2 Storage Manager

**Step 1: Create Storage Manager (`src/managers/StorageManager.js`)**

```javascript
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
        notes[existingIndex] = note;
      } else {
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
        return false; // Note not found
      }

      const notesData = filteredNotes.map((n) => n.toJSON());
      return this.setItem(this.STORAGE_KEYS.NOTES, notesData);
    } catch (error) {
      console.error(`Failed to delete note ${id}:`, error);
      return false;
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
    return 5 * 1024 * 1024; // 5MB conservative estimate
  }

  /**
   * Export all data as JSON
   * @returns {string} JSON string of all data
   */
  exportData() {
    try {
      const exportData = {
        notes: this.getItem(this.STORAGE_KEYS.NOTES) || [],
        settings: this.getItem(this.STORAGE_KEYS.SETTINGS) || this.DEFAULT_SETTINGS,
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

      if (Array.isArray(data.notes)) {
        this.setItem(this.STORAGE_KEYS.NOTES, data.notes);
      }

      if (data.settings) {
        this.setItem(this.STORAGE_KEYS.SETTINGS, data.settings);
      }

      return true;
    }
```
