    } catch (error) {
      console.error("Failed to import data:", error);
      return false;
    }

}

/\*\*

- Clear all application data
- @returns {boolean} Success status
  \*/
  clearAll() {
  try {
  Object.values(this.STORAGE_KEYS).forEach((key) => {
  localStorage.removeItem(key);
  });
  this.initializeStorage();
  return true;
  } catch (error) {
  console.error("Failed to clear storage:", error);
  return false;
  }
  }
  }

// Create singleton instance
const storageManager = new StorageManager();

export default storageManager;

````

### 3.3 Theme Manager

**Step 1: Create Theme Manager (`src/managers/ThemeManager.js`)**
```javascript
/**
 * Theme Manager for Notedly Application
 * Handles dark/light mode switching and theme persistence
 */

import storageManager from "./StorageManager.js";

export class ThemeManager {
  constructor() {
    this.themes = {
      light: {
        name: "light",
        displayName: "Light",
        colors: {
          primary: "#3b82f6",
          secondary: "#6b7280",
          background: "#ffffff",
          surface: "#f9fafb",
          text: "#111827",
          textSecondary: "#6b7280",
          border: "#e5e7eb",
          accent: "#10b981",
        },
      },
      dark: {
        name: "dark",
        displayName: "Dark",
        colors: {
          primary: "#60a5fa",
          secondary: "#9ca3af",
          background: "#111827",
          surface: "#1f2937",
          text: "#f9fafb",
          textSecondary: "#d1d5db",
          border: "#374151",
          accent: "#34d399",
        },
      },
    };

    this.currentTheme = "light";
    this.systemPreference = "light";
    this.autoDetect = true;

    this.init();
  }

  /**
   * Initialize theme manager
   */
  init() {
    this.detectSystemPreference();
    this.loadThemePreference();

    if (!this.currentTheme || this.currentTheme === "auto") {
      this.currentTheme = "light";
    }

    this.applyTheme(this.currentTheme);
    this.setupSystemThemeListener();

    console.log(`🎨 Theme Manager initialized with theme: ${this.currentTheme}`);
  }

  /**
   * Detect system color scheme preference
   */
  detectSystemPreference() {
    if (window.matchMedia) {
      const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
      this.systemPreference = darkModeQuery.matches ? "dark" : "light";
    }
  }

  /**
   * Load theme preference from storage
   */
  loadThemePreference() {
    try {
      const settings = storageManager.getSettings();

      if (settings.theme && this.themes[settings.theme]) {
        this.currentTheme = settings.theme;
        this.autoDetect = false;
      } else if (this.autoDetect) {
        this.currentTheme = this.systemPreference;
      }
    } catch (error) {
      console.error("Failed to load theme preference:", error);
      this.currentTheme = this.systemPreference;
    }
  }

  /**
   * Save theme preference to storage
   * @param {string} theme - Theme name
   */
  saveThemePreference(theme) {
    try {
      storageManager.saveSettings({ theme });
    } catch (error) {
      console.error("Failed to save theme preference:", error);
    }
  }

  /**
   * Apply theme to the document
   * @param {string} themeName - Theme to apply
   */
  applyTheme(themeName) {
    const theme = this.themes[themeName];
    if (!theme) return;

    console.log(`🎨 Applying theme: ${themeName}`);

    // Apply theme class to document
    document.documentElement.className = document.documentElement.className
      .replace(/theme-\w+/g, "")
      .trim();
    document.documentElement.classList.add(`theme-${themeName}`);

    // Apply TailwindCSS dark mode class
    if (themeName === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Apply CSS custom properties
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([property, value]) => {
      root.style.setProperty(`--color-${property}`, value);
    });

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(theme.colors.background);
  }

  /**
   * Update meta theme-color for mobile browsers
   * @param {string} color - Background color
   */
  updateMetaThemeColor(color) {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');

    if (!metaThemeColor) {
      metaThemeColor = document.createElement("meta");
      metaThemeColor.name = "theme-color";
      document.head.appendChild(metaThemeColor);
    }

    metaThemeColor.content = color;
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const newTheme = this.currentTheme === "light" ? "dark" : "light";
    console.log(`🔄 Toggling theme from ${this.currentTheme} to ${newTheme}`);
    this.setTheme(newTheme);
  }

  /**
   * Set and apply a theme
   * @param {string} themeName - Name of the theme to apply
   * @param {boolean} savePreference - Whether to save the preference
   */
  setTheme(themeName, savePreference = true) {
    if (!this.themes[themeName]) {
      console.error(`Theme "${themeName}" not found`);
      return false;
    }

    const previousTheme = this.currentTheme;
    this.currentTheme = themeName;
    this.autoDetect = false;

    this.applyTheme(themeName);

    if (savePreference) {
      this.saveThemePreference(themeName);
    }

    this.emitThemeEvent("theme-changed", {
      previousTheme,
      currentTheme: themeName,
      theme: this.themes[themeName],
    });

    return true;
  }

  /**
   * Setup listener for system theme changes
   */
  setupSystemThemeListener() {
    if (window.matchMedia) {
      const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

      darkModeQuery.addEventListener("change", (e) => {
        this.systemPreference = e.matches ? "dark" : "light";

        if (this.autoDetect) {
          this.setTheme(this.systemPreference);
        }

        this.emitThemeEvent("system-preference-changed", {
          systemPreference: this.systemPreference,
        });
      });
    }
  }

  /**
   * Get current theme information
   * @returns {Object} Current theme object
   */
  getCurrentTheme() {
    return {
      name: this.currentTheme,
      ...this.themes[this.currentTheme],
      isSystemPreference: this.currentTheme === this.systemPreference,
      autoDetect: this.autoDetect,
    };
  }

  /**
   * Check if current theme is dark
   * @returns {boolean}
   */
  isDarkTheme() {
    return this.currentTheme === "dark";
  }

  /**
   * Emit theme-related events
   * @param {string} eventName - Event name
   * @param {Object} detail - Event detail
   */
  emitThemeEvent(eventName, detail) {
    window.dispatchEvent(
      new CustomEvent(`theme:${eventName}`, {
        detail: {
          ...detail,
          timestamp: new Date().toISOString(),
        },
      })
    );
  }

  /**
   * Add theme change listener
   * @param {Function} callback - Callback function
   */
  onThemeChange(callback) {
    window.addEventListener("theme:theme-changed", (event) => {
      callback(event.detail);
    });
  }
}

// Create singleton instance
const themeManager = new ThemeManager();

export default themeManager;
````

---

## 4. UI Components

### 4.1 Button Component

**Step 1: Create Button Component (`src/components/Button.js`)**

```javascript
/**
 * Button Component for Notedly Application
 * Reusable button component with various styles and states
 */

export class Button {
  constructor(options = {}) {
    this.options = {
      text: options.text || "Button",
      type: options.type || "button",
      variant: options.variant || "primary",
      size: options.size || "medium",
      icon: options.icon || null,
      iconPosition: options.iconPosition || "left",
      disabled: options.disabled || false,
      loading: options.loading || false,
      fullWidth: options.fullWidth || false,
      className: options.className || "",
      onClick: options.onClick || null,
      ...options,
    };

    this.element = null;
    this.loadingSpinner = null;
    this.render();
  }

  /**
   * Render the button element
   */
  render() {
    this.element = document.createElement("button");
    this.element.type = this.options.type;
    this.element.className = this.getButtonClasses();

    this.updateContent();
    this.updateAttributes();
    this.addEventListeners();

    return this.element;
  }

  /**
   * Get CSS classes for the button
   * @returns {string} CSS classes
   */
  getButtonClasses() {
    const baseClasses = [
      "btn",
      "inline-flex",
      "items-center",
      "justify-center",
      "font-medium",
      "rounded-lg",
      "transition-all",
      "duration-200",
      "focus:outline-none",
      "focus:ring-2",
      "focus:ring-offset-2",
      "disabled:opacity-50",
      "disabled:cursor-not-allowed",
    ];

    const sizeClasses = {
      small: ["px-3", "py-1.5", "text-sm"],
      medium: ["px-4", "py-2", "text-sm"],
      large: ["px-6", "py-3", "text-base"],
    };

    const variantClasses = {
      primary: [
        "bg-blue-600",
        "text-white",
        "hover:bg-blue-700",
        "focus:ring-blue-500",
        "dark:bg-blue-500",
        "dark:hover:bg-blue-600",
      ],
      secondary: [
        "bg-gray-600",
        "text-white",
        "hover:bg-gray-700",
        "focus:ring-gray-500",
        "dark:bg-gray-500",
        "dark:hover:bg-gray-600",
      ],
      outline: [
        "border",
        "border-gray-300",
        "bg-white",
        "text-gray-700",
        "hover:bg-gray-50",
        "focus:ring-blue-500",
        "dark:border-gray-600",
        "dark:bg-gray-800",
        "dark:text-gray-300",
        "dark:hover:bg-gray-700",
      ],
      danger: [
        "bg-red-600",
        "text-white",
        "hover:bg-red-700",
        "focus:ring-red-500",
        "dark:bg-red-500",
        "dark:hover:bg-red-600",
      ],
    };

    const fullWidthClass = this.options.fullWidth ? ["w-full"] : [];

    const allClasses = [
      ...baseClasses,
      ...sizeClasses[this.options.size],
      ...variantClasses[this.options.variant],
      ...fullWidthClass,
    ];

    if (this.options.className) {
      allClasses.push(this.options.className);
    }

    return allClasses.join(" ");
  }

  /**
   * Update button content
   */
  updateContent() {
    this.element.innerHTML = "";

    const content = document.createElement("span");
    content.className = "flex items-center gap-2";

    if (this.options.loading) {
      this.loadingSpinner = this.createLoadingSpinner();
      content.appendChild(this.loadingSpinner);
    }

    if (this.options.icon && !this.options.loading) {
      const icon = this.createIcon();
      if (this.options.iconPosition === "left") {
        content.appendChild(icon);
      }
    }

    if (this.options.text) {
      const textSpan = document.createElement("span");
      textSpan.textContent = this.options.text;
      content.appendChild(textSpan);
    }

    if (
      this.options.icon &&
      !this.options.loading &&
      this.options.iconPosition === "right"
    ) {
      const icon = this.createIcon();
      content.appendChild(icon);
    }

    this.element.appendChild(content);
  }

  /**
   * Create icon element
   * @returns {HTMLElement} Icon element
   */
  createIcon() {
    const icon = document.createElement("span");
    icon.className = "w-4 h-4";

    if (typeof this.options.icon === "string") {
      icon.innerHTML = this.options.icon;
    } else if (this.options.icon instanceof HTMLElement) {
      icon.appendChild(this.options.icon.cloneNode(true));
    }

    return icon;
  }

  /**
   * Create loading spinner
   * @returns {HTMLElement} Loading spinner element
   */
  createLoadingSpinner() {
    const spinner = document.createElement("div");
    spinner.className =
      "animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full";
    return spinner;
  }

  /**
   * Update button attributes
   */
  updateAttributes() {
    this.element.disabled = this.options.disabled || this.options.loading;

    if (this.options.ariaLabel) {
      this.element.setAttribute("aria-label", this.options.ariaLabel);
    }

    if (this.options.title) {
      this.element.title = this.options.title;
    }
  }

  /**
   * Add event listeners
   */
  addEventListeners() {
    if (this.options.onClick) {
      this.element.addEventListener("click", (event) => {
        if (!this.options.disabled && !this.options.loading) {
          this.options.onClick(event);
        }
      });
    }
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Button element
   */
  getElement() {
    return this.element;
  }

  /**
   * Static method to create common button types
   */
  static primary(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "primary", ...options });
  }

  static secondary(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "secondary", ...options });
  }

  static outline(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "outline", ...options });
  }

  static danger(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "danger", ...options });
  }
}

export default Button;
```

### 4.2 Modal Component

**Step 1: Create Modal Component (`src/components/Modal.js`)**

```javascript
/**
 * Modal Component for Notedly Application
 * Reusable modal dialog component with various configurations
 */

import Button from "./Button.js";

export class Modal {
  constructor(options = {}) {
    this.options = {
      title: options.title || "",
      content: options.content || "",
      size: options.size || "medium",
      closable: options.closable !== false,
      backdrop: options.backdrop !== false,
      keyboard: options.keyboard !== false,
      animation: options.animation !== false,
      className: options.className || "",
      onShow: options.onShow || null,
      onHide: options.onHide || null,
      onConfirm: options.onConfirm || null,
      onCancel: options.onCancel || null,
      buttons: options.buttons || null,
      ...options,
    };

    this.isVisible = false;
    this.element = null;
    this.backdrop = null;
    this.dialog = null;
    this.focusableElements = [];
    this.previousActiveElement = null;

    this.render();
    this.bindEvents();
  }

  /**
   * Render the modal structure
   */
  render() {
    this.element = document.createElement("div");
    this.element.className = this.getModalClasses();
    this.element.setAttribute("role", "dialog");
    this.element.setAttribute("aria-modal", "true");
    this.element.style.display = "none";

    if (this.options.backdrop) {
      this.backdrop = document.createElement("div");
      this.backdrop.className =
        "fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300";
      this.element.appendChild(this.backdrop);
    }

    this.dialog = document.createElement("div");
    this.dialog.className = this.getDialogClasses();

    const modalContent = this.createModalContent();
    this.dialog.appendChild(modalContent);

    this.element.appendChild(this.dialog);

    return this.element;
  }

  /**
   * Get modal container classes
   * @returns {string} CSS classes
   */
  getModalClasses() {
    const baseClasses = [
      "modal",
      "fixed",
      "inset-0",
      "z-50",
      "flex",
      "items-center",
      "justify-center",
      "p-4",
    ];

    if (this.options.className) {
      baseClasses.push(this.options.className);
    }

    return baseClasses.join(" ");
  }

  /**
   * Get dialog classes based on size
   * @returns {string} CSS classes
   */
  getDialogClasses() {
    const baseClasses = [
      "modal-dialog",
      "relative",
      "w-full",
      "max-h-full",
      "overflow-auto",
    ];

    const sizeClasses = {
      small: ["max-w-sm"],
      medium: ["max-w-md"],
      large: ["max-w-2xl"],
      full: ["max-w-full", "h-full"],
    };

    return [...baseClasses, ...sizeClasses[this.options.size]].join(" ");
  }

  /**
   * Create modal content structure
   * @returns {HTMLElement} Modal content element
   */
  createModalContent() {
    const content = document.createElement("div");
    content.className = [
      "modal-content",
      "bg-white",
      "dark:bg-gray-800",
      "rounded-lg",
      "shadow-xl",
      "transform",
      "transition-all",
      "duration-300",
      "scale-95",
      "opacity-0",
    ].join(" ");

    if (this.options.title || this.options.closable) {
      const header = this.createHeader();
      content.appendChild(header);
    }

    const body = this.createBody();
    content.appendChild(body);

    if (
      this.options.buttons ||
      this.options.onConfirm ||
      this.options.onCancel
    ) {
      const footer = this.createFooter();
      content.appendChild(footer);
    }

    return content;
  }

  /**
   * Create modal header
   * @returns {HTMLElement} Header element
   */
  createHeader() {
    const header = document.createElement("div");
    header.className = [
      "modal-header",
      "flex",
      "items-center",
      "justify-between",
      "p-6",
      "border-b",
      "border-gray-200",
      "dark:border-gray-700",
    ].join(" ");

    if (this.options.title) {
      const title = document.createElement("h3");
      title.className = "text-lg font-semibold text-gray-900 dark:text-white";
      title.textContent = this.options.title;
      header.appendChild(title);
    }

    if (this.options.closable) {
      const closeButton = this.createCloseButton();
      header.appendChild(closeButton);
    }

    return header;
  }

  /**
   * Create close button
   * @returns {HTMLElement} Close button element
   */
  createCloseButton() {
    const closeButton = document.createElement("button");
    closeButton.className = [
      "text-gray-400",
      "hover:text-gray-600",
      "dark:hover:text-gray-300",
      "transition-colors",
      "duration-200",
    ].join(" ");
    closeButton.innerHTML = `
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>
    `;
    closeButton.setAttribute("aria-label", "Close modal");
    closeButton.addEventListener("click", () => this.hide());

    return closeButton;
  }

  /**
   * Create modal body
   * @returns {HTMLElement} Body element
   */
  createBody() {
    const body = document.createElement("div");
    body.className = "modal-body p-6 text-gray-900 dark:text-white";

    if (typeof this.options.content === "string") {
      body.innerHTML = this.options.content;
    } else if (this.options.content instanceof HTMLElement) {
      body.appendChild(this.options.content);
    }

    return body;
  }

  /**
   * Create modal footer
   * @returns {HTMLElement} Footer element
   */
  createFooter() {
    const footer = document.createElement("div");
    footer.className = [
      "modal-footer",
      "flex",
      "justify-end",
      "gap-3",
      "p-6",
      "border-t",
      "border-gray-200",
      "dark:border-gray-700",
    ].join(" ");

    if (this.options.buttons && Array.isArray(this.options.buttons)) {
      this.options.buttons.forEach((buttonConfig) => {
        const button = new Button(buttonConfig);
        footer.appendChild(button.getElement());
      });
    } else {
      if (this.options.onCancel) {
        const cancelButton = Button.secondary("Cancel", () => {
          if (this.options.onCancel) {
            this.options.onCancel();
          }
          this.hide();
        });
        footer.appendChild(cancelButton.getElement());
      }

      if (this.options.onConfirm) {
        const confirmButton = Button.primary("Confirm", () => {
          if (this.options.onConfirm) {
            this.options.onConfirm();
          }
          this.hide();
        });
        footer.appendChild(confirmButton.getElement());
      }
    }

    return footer;
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    if (this.backdrop && this.options.backdrop) {
      this.backdrop.addEventListener("click", () => this.hide());
    }

    if (this.options.keyboard) {
      this.handleKeydown = this.handleKeydown.bind(this);
    }

    if (this.dialog) {
      this.dialog.addEventListener("click", (e) => e.stopPropagation());
    }
  }

  /**
   * Handle keyboard events
   * @param {KeyboardEvent} event
   */
  handleKeydown(event) {
    if (event.key === "Escape" && this.options.closable) {
      this.hide();
    }
  }

  /**
   * Show the modal
   */
  show() {
    if (this.isVisible) return;

    this.previousActiveElement = document.activeElement;

    if (!this.element.parentNode) {
      document.body.appendChild(this.element);
    }

    this.element.style.display = "flex";
    document.body.classList.add("modal-open", "overflow-hidden");

    requestAnimationFrame(() => {
      const content = this.element.querySelector(".modal-content");
      if (content) {
        content.classList.remove("scale-95", "opacity-0");
        content.classList.add("scale-100", "opacity-100");
      }
    });

    if (this.options.keyboard) {
      document.addEventListener("keydown", this.handleKeydown);
    }

    this.isVisible = true;

    if (this.options.onShow) {
      this.options.onShow();
    }

    this.element.dispatchEvent(new CustomEvent("modal:show"));
  }

  /**
   * Hide the modal
   */
  hide() {
    if (!this.isVisible || !this.element) return;

    const content = this.element.querySelector(".modal-content");

    if (this.options.animation && content) {
      content.classList.remove("scale-100", "opacity-100");
      content.classList.add("scale-95", "opacity-0");

      setTimeout(() => {
        this.completeHide();
      }, 300);
    } else {
      this.completeHide();
    }
  }

  /**
   * Complete the hide process
   */
  completeHide() {
    if (!this.element) return;

    this.element.style.display = "none";
    document.body.classList.remove("modal-open", "overflow-hidden");
    document.body.style.overflow = "";

    if (this.options.keyboard) {
      document.removeEventListener("keydown", this.handleKeydown);
    }

    if (this.previousActiveElement) {
      this.previousActiveElement.focus();
      this.previousActiveElement = null;
    }

    this.isVisible = false;

    if (this.options.onHide) {
      this.options.onHide();
    }

    if (this.element) {
      this.element.dispatchEvent(new CustomEvent("modal:hide"));
    }
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Modal element
   */
  getElement() {
    return this.element;
  }

  /**
   * Destroy the modal
   */
  destroy() {
    this.hide();

    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }

    this.element = null;
    this.backdrop = null;
    this.dialog = null;
    this.focusableElements = [];
  }

  /**
   * Static method to create confirmation modal
   * @param {Object} options - Modal options
   * @returns {Modal} Modal instance
   */
  static confirm(options) {
    return new Modal({
      size: "small",
      ...options,
      onConfirm: options.onConfirm || (() => {}),
      onCancel: options.onCancel || (() => {}),
    });
  }
}

export default Modal;
```

---

## 5. Views and Controllers

### 5.1 Main Application Controller

**Step 1: Create Main App Controller (`src/app/NotesApp.js`)**

```javascript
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
      await this.initializeManagers();
      this.setupRoutes();
      this.initializeTheme();
      this.setupErrorHandling();
      this.setupGlobalShortcuts();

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
    if (!storageManager.isStorageAvailable()) {
      throw new Error("LocalStorage is not available");
    }

    const notes = storageManager.getAllNotes();
    if (notes.length === 0) {
      await this.initializeDummyData();
    }
  }

  /**
   * Setup application routes
   */
  setupRoutes() {
    router.addRoute(
      "/",
      async () => {
        return this.showDashboard();
      },
      { showLoading: true }
    );

    router.addRoute(
      "/editor/:id",
      async (params) => {
        return this.showEditor(params.id);
      },
      { showLoading: true }
    );

    router.addRoute(
      "/new",
      async () => {
        return this.showEditor();
      },
      { showLoading: true }
    );

    router.setDefaultRoute("/");
    router.start();
  }

  /**
   * Initialize theme
   */
  initializeTheme() {
    const currentTheme = themeManager.getCurrentTheme();
    console.log("Current theme:", currentTheme.name);
  }

  /**
   * Setup global error handling
   */
  setupErrorHandling() {
    const isIgnorable = (err) => {
      const msg = typeof err === "string" ? err : err?.message || "";
      if (!msg) return false;
      return (
        msg.includes("A listener indicated an asynchronous response") ||
        msg.includes("message channel closed before a response was received")
      );
    };

    window.addEventListener("unhandledrejection", (event) => {
      if (isIgnorable(event.reason)) {
        event.preventDefault?.();
        return;
      }
      console.error("Unhandled promise rejection:", event.reason);
      this.showError("An unexpected error occurred. Please try again.");
      event.preventDefault();
    });

    window.addEventListener("error", (event) => {
      const err = event.error || event.message;
      if (isIgnorable(err)) {
        event.preventDefault?.();
        return;
      }
      console.error("Global error:", event.error);
      this.showError("An unexpected error occurred. Please refresh the page.");
    });

    window.addEventListener("router:error", (event) => {
      console.error("Router error:", event.detail);
      this.showError(event.detail.message || "Navigation error occurred.");
    });
  }
```
