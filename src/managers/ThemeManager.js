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

    // Initialize theme
    this.init();
  }

  /**
   * Initialize theme manager
   */
  init() {
    // Detect system preference
    this.detectSystemPreference();

    // Load saved theme preference
    this.loadThemePreference();

    // Ensure we start with light mode by default
    if (!this.currentTheme || this.currentTheme === "auto") {
      this.currentTheme = "light";
    }

    // Apply initial theme
    this.applyTheme(this.currentTheme);

    // Listen for system theme changes
    this.setupSystemThemeListener();

    console.log(
      `🎨 Theme Manager initialized with theme: ${this.currentTheme}`
    );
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
   * Setup listener for system theme changes
   */
  setupSystemThemeListener() {
    if (window.matchMedia) {
      const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

      darkModeQuery.addEventListener("change", (e) => {
        this.systemPreference = e.matches ? "dark" : "light";

        // Auto-apply if auto-detect is enabled
        if (this.autoDetect) {
          this.setTheme(this.systemPreference);
        }

        // Emit system preference change event
        this.emitThemeEvent("system-preference-changed", {
          systemPreference: this.systemPreference,
        });
      });
    }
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

    // Apply the theme
    this.applyTheme(themeName);

    // Save preference
    if (savePreference) {
      this.saveThemePreference(themeName);
    }

    // Emit theme change event
    this.emitThemeEvent("theme-changed", {
      previousTheme,
      currentTheme: themeName,
      theme: this.themes[themeName],
    });

    return true;
  }

  /**
   * Apply theme to the document
   * @param {string} themeName - Theme to apply
   */
  applyTheme(themeName) {
    const theme = this.themes[themeName];
    if (!theme) return;

    console.log(`🎨 Applying theme: ${themeName}`);
    console.log(
      `📋 Current document classes before:`,
      document.documentElement.className
    );

    // Apply theme class to document for custom CSS variables
    document.documentElement.className = document.documentElement.className
      .replace(/theme-\w+/g, "")
      .trim();
    document.documentElement.classList.add(`theme-${themeName}`);

    // Apply TailwindCSS dark mode class
    if (themeName === "dark") {
      document.documentElement.classList.add("dark");
      console.log(`🌙 Added 'dark' class to document`);
    } else {
      document.documentElement.classList.remove("dark");
      console.log(`☀️ Removed 'dark' class from document`);
    }

    console.log(
      `📋 Current document classes after:`,
      document.documentElement.className
    );

    // Apply CSS custom properties
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([property, value]) => {
      root.style.setProperty(`--color-${property}`, value);
    });

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(theme.colors.background);

    console.log(`✅ Theme ${themeName} applied successfully`);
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
   * Enable auto-detection of system theme
   */
  enableAutoDetect() {
    this.autoDetect = true;
    this.setTheme(this.systemPreference);

    // Save auto-detect preference
    this.saveThemePreference("auto");
  }

  /**
   * Disable auto-detection of system theme
   */
  disableAutoDetect() {
    this.autoDetect = false;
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
   * Get all available themes
   * @returns {Object} All themes
   */
  getAllThemes() {
    return { ...this.themes };
  }

  /**
   * Get system preference
   * @returns {string} System theme preference
   */
  getSystemPreference() {
    return this.systemPreference;
  }

  /**
   * Check if current theme is dark
   * @returns {boolean}
   */
  isDarkTheme() {
    return this.currentTheme === "dark";
  }

  /**
   * Check if current theme is light
   * @returns {boolean}
   */
  isLightTheme() {
    return this.currentTheme === "light";
  }

  /**
   * Add a custom theme
   * @param {string} name - Theme name
   * @param {Object} themeConfig - Theme configuration
   */
  addTheme(name, themeConfig) {
    if (this.themes[name]) {
      console.warn(`Theme "${name}" already exists and will be overwritten`);
    }

    this.themes[name] = {
      name,
      ...themeConfig,
    };
  }

  /**
   * Remove a custom theme
   * @param {string} name - Theme name to remove
   */
  removeTheme(name) {
    if (name === "light" || name === "dark") {
      console.error("Cannot remove built-in themes");
      return false;
    }

    if (this.themes[name]) {
      delete this.themes[name];

      // Switch to default theme if current theme was removed
      if (this.currentTheme === name) {
        this.setTheme("light");
      }

      return true;
    }

    return false;
  }

  /**
   * Get theme-aware color
   * @param {string} colorName - Color property name
   * @returns {string} Color value
   */
  getColor(colorName) {
    const theme = this.themes[this.currentTheme];
    return theme?.colors?.[colorName] || "";
  }

  /**
   * Generate CSS variables for current theme
   * @returns {string} CSS variables string
   */
  generateCSSVariables() {
    const theme = this.themes[this.currentTheme];
    if (!theme) return "";

    return Object.entries(theme.colors)
      .map(([property, value]) => `--color-${property}: ${value};`)
      .join("\n");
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

  /**
   * Remove theme change listener
   * @param {Function} callback - Callback function
   */
  offThemeChange(callback) {
    window.removeEventListener("theme:theme-changed", callback);
  }

  /**
   * Get theme preference for export
   * @returns {Object} Theme preference data
   */
  exportPreferences() {
    return {
      currentTheme: this.currentTheme,
      autoDetect: this.autoDetect,
      systemPreference: this.systemPreference,
    };
  }

  /**
   * Import theme preferences
   * @param {Object} preferences - Theme preferences
   */
  importPreferences(preferences) {
    if (preferences.currentTheme && this.themes[preferences.currentTheme]) {
      this.currentTheme = preferences.currentTheme;
    }

    if (typeof preferences.autoDetect === "boolean") {
      this.autoDetect = preferences.autoDetect;
    }

    // Apply the imported theme
    this.applyTheme(this.currentTheme);
    this.saveThemePreference(this.currentTheme);
  }

  /**
   * Reset to default theme settings
   */
  reset() {
    this.currentTheme = "light";
    this.autoDetect = true;
    this.applyTheme(this.currentTheme);
    this.saveThemePreference(this.currentTheme);
  }
}

// Create singleton instance
const themeManager = new ThemeManager();

export default themeManager;
