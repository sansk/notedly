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

    // Don't handle initial route here - wait for routes to be added
  }

  /**
   * Start the router after routes have been added
   */
  start() {
    // Handle initial route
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
    // Convert path parameters (:param) to regex groups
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
      // Normalize path
      const normalizedPath = this.normalizePath(path);

      // Update browser history
      if (replace) {
        history.replaceState(state, "", normalizedPath);
      } else {
        history.pushState(state, "", normalizedPath);
      }

      // Handle the route
      this.handleRoute(normalizedPath, state);
    } catch (error) {
      console.error("Navigation failed:", error);
      this.handleError(error);
    }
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
      // Store current route info
      this.currentRoute = {
        path: route.path,
        params,
        state,
        options: route.options,
      };

      // Show loading state if needed
      if (route.options.showLoading) {
        this.showLoading();
      }

      // Execute route handler
      const result = await route.handler(params, state);

      // Store current view reference
      if (result && typeof result === "object" && result.destroy) {
        this.currentView = result;
      }

      // Hide loading state
      if (route.options.showLoading) {
        this.hideLoading();
      }

      // Emit route change event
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
   * Handle hash change events
   * @param {HashChangeEvent} event
   */
  handleHashChange(event) {
    // If using hash-based routing
    if (this.useHash) {
      const hash = window.location.hash.slice(1) || "/";
      this.handleRoute(hash);
    }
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
   * Handle 404 - route not found
   * @param {string} path
   */
  handleNotFound(path) {
    console.warn(`Route not found: ${path}`);

    // Try to redirect to default route
    if (path !== this.defaultRoute) {
      this.replace(this.defaultRoute);
    } else {
      // Show 404 error
      this.showError(
        "Page not found",
        `The requested page "${path}" could not be found.`
      );
    }
  }

  /**
   * Handle routing errors
   * @param {Error} error
   */
  handleError(error) {
    console.error("Router error:", error);
    this.showError(
      "Navigation Error",
      "An error occurred while navigating. Please try again."
    );
  }

  /**
   * Normalize path by removing trailing slashes and ensuring leading slash
   * @param {string} path
   * @returns {string}
   */
  normalizePath(path) {
    if (!path || path === "/") return "/";

    // Ensure leading slash
    if (!path.startsWith("/")) {
      path = "/" + path;
    }

    // Remove trailing slash (except for root)
    if (path.length > 1 && path.endsWith("/")) {
      path = path.slice(0, -1);
    }

    return path;
  }

  /**
   * Get current route information
   * @returns {Object|null}
   */
  getCurrentRoute() {
    return this.currentRoute;
  }

  /**
   * Check if a route is currently active
   * @param {string} path
   * @returns {boolean}
   */
  isActive(path) {
    if (!this.currentRoute) return false;
    return (
      this.normalizePath(path) === this.normalizePath(window.location.pathname)
    );
  }

  /**
   * Generate URL for a route with parameters
   * @param {string} path
   * @param {Object} params
   * @returns {string}
   */
  generateUrl(path, params = {}) {
    let url = path;

    // Replace parameters in path
    Object.keys(params).forEach((key) => {
      url = url.replace(`:${key}`, params[key]);
    });

    return url;
  }

  /**
   * Set default route
   * @param {string} path
   */
  setDefaultRoute(path) {
    this.defaultRoute = this.normalizePath(path);
  }

  /**
   * Destroy current view if it exists
   */
  destroyCurrentView() {
    if (this.currentView && typeof this.currentView.destroy === "function") {
      this.currentView.destroy();
      this.currentView = null;
    }
  }

  /**
   * Show loading indicator
   */
  showLoading() {
    // Emit loading event
    window.dispatchEvent(
      new CustomEvent("router:loading", { detail: { loading: true } })
    );
  }

  /**
   * Hide loading indicator
   */
  hideLoading() {
    // Emit loading event
    window.dispatchEvent(
      new CustomEvent("router:loading", { detail: { loading: false } })
    );
  }

  /**
   * Show error message
   * @param {string} title
   * @param {string} message
   */
  showError(title, message) {
    // Emit error event
    window.dispatchEvent(
      new CustomEvent("router:error", {
        detail: { title, message },
      })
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
   * Add route guard (middleware)
   * @param {Function} guard - Guard function
   */
  addGuard(guard) {
    // Implementation for route guards/middleware
    // This can be extended for authentication, permissions, etc.
  }

  /**
   * Destroy the router
   */
  destroy() {
    window.removeEventListener("popstate", this.handlePopState);
    window.removeEventListener("hashchange", this.handleHashChange);
    this.destroyCurrentView();
    this.routes.clear();
    this.currentRoute = null;
  }
}

// Create singleton instance
const router = new Router();

export default router;
