/**
 * SearchBar Component for Notedly Application
 * Provides search functionality with filters and suggestions
 */

export class SearchBar {
  constructor(options = {}) {
    this.options = {
      placeholder: options.placeholder || "Search notes...",
      debounceDelay: options.debounceDelay || 300,
      showFilters: options.showFilters !== false, // Default true
      showSuggestions: options.showSuggestions !== false, // Default true
      maxSuggestions: options.maxSuggestions || 5,
      onSearch: options.onSearch || null,
      onFilter: options.onFilter || null,
      onClear: options.onClear || null,
      className: options.className || "",
      ...options,
    };

    this.element = null;
    this.searchInput = null;
    this.filterButton = null;
    this.clearButton = null;
    this.suggestionsContainer = null;
    this.filtersPanel = null;

    this.currentQuery = "";
    this.currentFilters = {
      category: "",
      tags: [],
      dateRange: "",
      favorite: false,
      archived: false,
    };
    this.suggestions = [];
    this.debounceTimer = null;
    this.isFiltersVisible = false;

    this.render();
    this.bindEvents();
  }

  /**
   * Render the search bar
   */
  render() {
    this.element = document.createElement("div");
    this.element.className = this.getContainerClasses();

    // Create main search container
    const searchContainer = this.createSearchContainer();
    this.element.appendChild(searchContainer);

    // Create filters panel
    if (this.options.showFilters) {
      this.filtersPanel = this.createFiltersPanel();
      this.element.appendChild(this.filtersPanel);
    }

    // Create suggestions container
    if (this.options.showSuggestions) {
      this.suggestionsContainer = this.createSuggestionsContainer();
      this.element.appendChild(this.suggestionsContainer);
    }

    return this.element;
  }

  /**
   * Get container CSS classes
   * @returns {string} CSS classes
   */
  getContainerClasses() {
    const baseClasses = ["search-bar", "relative", "w-full"];

    if (this.options.className) {
      baseClasses.push(this.options.className);
    }

    return baseClasses.join(" ");
  }

  /**
   * Create main search container
   * @returns {HTMLElement} Search container element
   */
  createSearchContainer() {
    const container = document.createElement("div");
    container.className = [
      "relative",
      "flex",
      "items-center",
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-lg",
      "shadow-sm",
      "focus-within:ring-2",
      "focus-within:ring-blue-500",
      "focus-within:border-blue-500",
    ].join(" ");

    // Search icon
    const searchIcon = document.createElement("div");
    searchIcon.className = "absolute left-3 text-gray-400";
    searchIcon.innerHTML = `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
      </svg>
    `;
    container.appendChild(searchIcon);

    // Search input
    this.searchInput = document.createElement("input");
    this.searchInput.type = "text";
    this.searchInput.placeholder = this.options.placeholder;
    this.searchInput.className = [
      "w-full",
      "pl-10",
      "pr-20",
      "py-3",
      "bg-transparent",
      "text-gray-900",
      "dark:text-white",
      "placeholder-gray-500",
      "dark:placeholder-gray-400",
      "border-none",
      "outline-none",
    ].join(" ");
    container.appendChild(this.searchInput);

    // Right side buttons container
    const buttonsContainer = document.createElement("div");
    buttonsContainer.className = "absolute right-2 flex items-center gap-1";

    // Clear button
    this.clearButton = document.createElement("button");
    this.clearButton.className = [
      "p-1",
      "text-gray-400",
      "hover:text-gray-600",
      "dark:hover:text-gray-300",
      "rounded",
      "transition-colors",
      "duration-200",
      "hidden",
    ].join(" ");
    this.clearButton.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>
    `;
    this.clearButton.title = "Clear search";
    buttonsContainer.appendChild(this.clearButton);

    // Filter button
    if (this.options.showFilters) {
      this.filterButton = document.createElement("button");
      this.filterButton.className = [
        "p-1",
        "text-gray-400",
        "hover:text-gray-600",
        "dark:hover:text-gray-300",
        "rounded",
        "transition-colors",
        "duration-200",
      ].join(" ");
      this.filterButton.innerHTML = `
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z"></path>
        </svg>
      `;
      this.filterButton.title = "Toggle filters";
      buttonsContainer.appendChild(this.filterButton);
    }

    container.appendChild(buttonsContainer);

    return container;
  }

  /**
   * Create filters panel
   * @returns {HTMLElement} Filters panel element
   */
  createFiltersPanel() {
    const panel = document.createElement("div");
    panel.className = [
      "filters-panel",
      "absolute",
      "top-full",
      "left-0",
      "right-0",
      "mt-2",
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "rounded-lg",
      "shadow-lg",
      "p-4",
      "z-10",
      "hidden",
    ].join(" ");

    // Filters grid
    const filtersGrid = document.createElement("div");
    filtersGrid.className =
      "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4";

    // Category filter
    const categoryFilter = this.createCategoryFilter();
    filtersGrid.appendChild(categoryFilter);

    // Date range filter
    const dateFilter = this.createDateFilter();
    filtersGrid.appendChild(dateFilter);

    // Status filters
    const statusFilter = this.createStatusFilter();
    filtersGrid.appendChild(statusFilter);

    // Tags filter
    const tagsFilter = this.createTagsFilter();
    filtersGrid.appendChild(tagsFilter);

    panel.appendChild(filtersGrid);

    // Filter actions
    const actionsContainer = document.createElement("div");
    actionsContainer.className =
      "flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700";

    const clearFiltersButton = document.createElement("button");
    clearFiltersButton.className = [
      "px-3",
      "py-1",
      "text-sm",
      "text-gray-600",
      "dark:text-gray-400",
      "hover:text-gray-800",
      "dark:hover:text-gray-200",
    ].join(" ");
    clearFiltersButton.textContent = "Clear Filters";
    clearFiltersButton.addEventListener("click", () => this.clearFilters());

    actionsContainer.appendChild(clearFiltersButton);
    panel.appendChild(actionsContainer);

    return panel;
  }

  /**
   * Create category filter
   * @returns {HTMLElement} Category filter element
   */
  createCategoryFilter() {
    const container = document.createElement("div");

    const label = document.createElement("label");
    label.className =
      "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2";
    label.textContent = "Category";
    container.appendChild(label);

    const select = document.createElement("select");
    select.className = [
      "w-full",
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-md",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
    ].join(" ");

    const options = [
      { value: "", text: "All Categories" },
      { value: "work", text: "Work" },
      { value: "personal", text: "Personal" },
      { value: "ideas", text: "Ideas" },
      { value: "research", text: "Research" },
    ];

    options.forEach((option) => {
      const optionElement = document.createElement("option");
      optionElement.value = option.value;
      optionElement.textContent = option.text;
      select.appendChild(optionElement);
    });

    select.addEventListener("change", () => {
      this.currentFilters.category = select.value;
      this.applyFilters();
    });

    container.appendChild(select);
    return container;
  }

  /**
   * Create date filter
   * @returns {HTMLElement} Date filter element
   */
  createDateFilter() {
    const container = document.createElement("div");

    const label = document.createElement("label");
    label.className =
      "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2";
    label.textContent = "Date Range";
    container.appendChild(label);

    const select = document.createElement("select");
    select.className = [
      "w-full",
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-md",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
    ].join(" ");

    const options = [
      { value: "", text: "All Time" },
      { value: "today", text: "Today" },
      { value: "yesterday", text: "Yesterday" },
      { value: "last 7 days", text: "Last 7 Days" },
      { value: "last 30 days", text: "Last 30 Days" },
      { value: "this month", text: "This Month" },
      { value: "last month", text: "Last Month" },
    ];

    options.forEach((option) => {
      const optionElement = document.createElement("option");
      optionElement.value = option.value;
      optionElement.textContent = option.text;
      select.appendChild(optionElement);
    });

    select.addEventListener("change", () => {
      this.currentFilters.dateRange = select.value;
      this.applyFilters();
    });

    container.appendChild(select);
    return container;
  }

  /**
   * Create status filter
   * @returns {HTMLElement} Status filter element
   */
  createStatusFilter() {
    const container = document.createElement("div");

    const label = document.createElement("label");
    label.className =
      "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2";
    label.textContent = "Status";
    container.appendChild(label);

    // Archive status dropdown
    const archiveSelect = document.createElement("select");
    archiveSelect.className = [
      "w-full",
      "px-3",
      "py-2",
      "mb-3",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-md",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
    ].join(" ");

    const archiveOptions = [
      { value: "active", text: "Active Notes" },
      { value: "all", text: "All Notes" },
      { value: "archived", text: "Archived Notes" },
    ];

    archiveOptions.forEach((option) => {
      const optionElement = document.createElement("option");
      optionElement.value = option.value;
      optionElement.textContent = option.text;
      archiveSelect.appendChild(optionElement);
    });

    archiveSelect.addEventListener("change", () => {
      const value = archiveSelect.value;
      if (value === "archived") {
        this.currentFilters.archived = "only";
      } else if (value === "all") {
        this.currentFilters.archived = "include";
      } else {
        this.currentFilters.archived = false;
      }
      this.applyFilters();
    });

    container.appendChild(archiveSelect);

    const checkboxContainer = document.createElement("div");
    checkboxContainer.className = "space-y-2";

    // Favorite checkbox
    const favoriteCheckbox = this.createCheckbox("favorite", "Favorites only");
    favoriteCheckbox.addEventListener("change", (e) => {
      this.currentFilters.favorite = e.target.checked;
      this.applyFilters();
    });
    checkboxContainer.appendChild(favoriteCheckbox);

    container.appendChild(checkboxContainer);
    return container;
  }

  /**
   * Create checkbox element
   * @param {string} id - Checkbox ID
   * @param {string} label - Checkbox label
   * @returns {HTMLElement} Checkbox container
   */
  createCheckbox(id, label) {
    const container = document.createElement("div");
    container.className = "flex items-center";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = id;
    checkbox.className = [
      "w-4",
      "h-4",
      "text-blue-600",
      "bg-gray-100",
      "dark:bg-gray-700",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded",
      "focus:ring-blue-500",
    ].join(" ");

    const labelElement = document.createElement("label");
    labelElement.htmlFor = id;
    labelElement.className = "ml-2 text-sm text-gray-700 dark:text-gray-300";
    labelElement.textContent = label;

    container.appendChild(checkbox);
    container.appendChild(labelElement);

    return container;
  }

  /**
   * Create tags filter
   * @returns {HTMLElement} Tags filter element
   */
  createTagsFilter() {
    const container = document.createElement("div");

    const label = document.createElement("label");
    label.className =
      "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2";
    label.textContent = "Tags";
    container.appendChild(label);

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Enter tags...";
    input.className = [
      "w-full",
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-700",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-md",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
    ].join(" ");

    input.addEventListener("input", (e) => {
      const tags = e.target.value
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);
      this.currentFilters.tags = tags;
      this.applyFilters();
    });

    container.appendChild(input);
    return container;
  }

  /**
   * Create suggestions container
   * @returns {HTMLElement} Suggestions container element
   */
  createSuggestionsContainer() {
    const container = document.createElement("div");
    container.className = [
      "suggestions-container",
      "absolute",
      "top-full",
      "left-0",
      "right-0",
      "mt-1",
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "rounded-lg",
      "shadow-lg",
      "max-h-60",
      "overflow-y-auto",
      "z-20",
      "hidden",
    ].join(" ");

    return container;
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Search input events
    this.searchInput.addEventListener("input", (e) => {
      this.handleSearchInput(e.target.value);
    });

    this.searchInput.addEventListener("keydown", (e) => {
      this.handleKeydown(e);
    });

    this.searchInput.addEventListener("focus", () => {
      this.showSuggestions();
    });

    this.searchInput.addEventListener("blur", () => {
      // Delay hiding suggestions to allow for clicks
      setTimeout(() => this.hideSuggestions(), 150);
    });

    // Clear button
    this.clearButton.addEventListener("click", () => {
      this.clearSearch();
    });

    // Filter button
    if (this.filterButton) {
      this.filterButton.addEventListener("click", () => {
        this.toggleFilters();
      });
    }

    // Click outside to close filters
    document.addEventListener("click", (e) => {
      if (this.element && !this.element.contains(e.target)) {
        this.hideFilters();
        this.hideSuggestions();
      }
    });
  }

  /**
   * Handle search input
   * @param {string} value - Input value
   */
  handleSearchInput(value) {
    this.currentQuery = value;

    // Show/hide clear button
    if (value) {
      this.clearButton.classList.remove("hidden");
    } else {
      this.clearButton.classList.add("hidden");
    }

    // Debounce search
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.performSearch(value);
    }, this.options.debounceDelay);

    // Update suggestions
    if (this.options.showSuggestions) {
      this.updateSuggestions(value);
    }
  }

  /**
   * Handle keydown events
   * @param {KeyboardEvent} event
   */
  handleKeydown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      this.performSearch(this.currentQuery);
      this.hideSuggestions();
    } else if (event.key === "Escape") {
      this.hideSuggestions();
      this.searchInput.blur();
    }
  }

  /**
   * Perform search
   * @param {string} query - Search query
   */
  performSearch(query) {
    if (this.options.onSearch) {
      this.options.onSearch(query, this.currentFilters);
    }
  }

  /**
   * Apply filters
   */
  applyFilters() {
    if (this.options.onFilter) {
      this.options.onFilter(this.currentFilters);
    }
  }

  /**
   * Clear search
   */
  clearSearch() {
    this.searchInput.value = "";
    this.currentQuery = "";
    this.clearButton.classList.add("hidden");
    this.hideSuggestions();

    if (this.options.onClear) {
      this.options.onClear();
    } else {
      this.performSearch("");
    }
  }

  /**
   * Clear filters
   */
  clearFilters() {
    this.currentFilters = {
      category: "",
      tags: [],
      dateRange: "",
      favorite: false,
      archived: false,
    };

    // Reset filter form elements
    const categorySelect = this.filtersPanel.querySelector("select");
    if (categorySelect) categorySelect.value = "";

    const dateSelect = this.filtersPanel.querySelectorAll("select")[1];
    if (dateSelect) dateSelect.value = "";

    const archiveSelect = this.filtersPanel.querySelectorAll("select")[2];
    if (archiveSelect) archiveSelect.value = "active";

    const checkboxes = this.filtersPanel.querySelectorAll(
      'input[type="checkbox"]'
    );
    checkboxes.forEach((checkbox) => (checkbox.checked = false));

    const tagsInput = this.filtersPanel.querySelector('input[type="text"]');
    if (tagsInput) tagsInput.value = "";

    this.applyFilters();
  }

  /**
   * Toggle filters panel
   */
  toggleFilters() {
    if (this.isFiltersVisible) {
      this.hideFilters();
    } else {
      this.showFilters();
    }
  }

  /**
   * Show filters panel
   */
  showFilters() {
    this.filtersPanel.classList.remove("hidden");
    this.isFiltersVisible = true;
    this.filterButton.classList.add("text-blue-500");
  }

  /**
   * Hide filters panel
   */
  hideFilters() {
    this.filtersPanel.classList.add("hidden");
    this.isFiltersVisible = false;
    this.filterButton.classList.remove("text-blue-500");
  }

  /**
   * Update suggestions
   * @param {string} query - Search query
   */
  updateSuggestions(query) {
    // This would typically fetch suggestions from a service
    // For now, we'll just show/hide the container
    if (query && this.suggestions.length > 0) {
      this.showSuggestions();
    } else {
      this.hideSuggestions();
    }
  }

  /**
   * Show suggestions
   */
  showSuggestions() {
    if (this.suggestionsContainer && this.suggestions.length > 0) {
      this.suggestionsContainer.classList.remove("hidden");
    }
  }

  /**
   * Hide suggestions
   */
  hideSuggestions() {
    if (this.suggestionsContainer) {
      this.suggestionsContainer.classList.add("hidden");
    }
  }

  /**
   * Set suggestions
   * @param {Array} suggestions - Array of suggestion objects
   */
  setSuggestions(suggestions) {
    this.suggestions = suggestions.slice(0, this.options.maxSuggestions);
    this.renderSuggestions();
  }

  /**
   * Render suggestions
   */
  renderSuggestions() {
    if (!this.suggestionsContainer) return;

    this.suggestionsContainer.innerHTML = "";

    this.suggestions.forEach((suggestion) => {
      const item = document.createElement("div");
      item.className = [
        "px-4",
        "py-2",
        "hover:bg-gray-100",
        "dark:hover:bg-gray-700",
        "cursor-pointer",
        "text-sm",
        "text-gray-700",
        "dark:text-gray-300",
      ].join(" ");

      item.textContent = suggestion.text || suggestion;
      item.addEventListener("click", () => {
        this.searchInput.value = suggestion.text || suggestion;
        this.handleSearchInput(this.searchInput.value);
        this.hideSuggestions();
      });

      this.suggestionsContainer.appendChild(item);
    });
  }

  /**
   * Get current search state
   * @returns {Object} Current search state
   */
  getSearchState() {
    return {
      query: this.currentQuery,
      filters: { ...this.currentFilters },
    };
  }

  /**
   * Set search state
   * @param {Object} state - Search state to set
   */
  setSearchState(state) {
    if (state.query !== undefined) {
      this.searchInput.value = state.query;
      this.currentQuery = state.query;
    }

    if (state.filters) {
      this.currentFilters = { ...this.currentFilters, ...state.filters };
      // Update filter UI elements here if needed
    }
  }

  /**
   * Focus the search input
   */
  focus() {
    this.searchInput.focus();
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Search bar element
   */
  getElement() {
    return this.element;
  }

  /**
   * Destroy the search bar
   */
  destroy() {
    clearTimeout(this.debounceTimer);

    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }

    this.element = null;
    this.searchInput = null;
    this.filterButton = null;
    this.clearButton = null;
    this.suggestionsContainer = null;
    this.filtersPanel = null;
  }
}

export default SearchBar;
