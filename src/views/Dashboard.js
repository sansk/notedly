/**
 * Dashboard View for Notedly Application
 * Main view displaying note cards with search and filtering capabilities
 */

import storageManager from "../managers/StorageManager.js";
import router from "../managers/Router.js";
import themeManager from "../managers/ThemeManager.js";
import SearchBar from "../components/SearchBar.js";
import NoteCard from "../components/NoteCard.js";
import Button from "../components/Button.js";
import Modal from "../components/Modal.js";
import Note from "../models/Note.js";

export class Dashboard {
  constructor() {
    this.element = null;
    this.searchBar = null;
    this.notesContainer = null;
    this.headerContainer = null;
    this.emptyState = null;
    this.loadingState = null;
    this.sortSelect = null;
    this.viewToggle = null;

    this.notes = [];
    this.filteredNotes = [];
    this.noteCards = [];
    this.currentView = "grid"; // grid or list
    this.currentSort = "updatedAt";
    this.currentSortOrder = "desc";
    this.searchQuery = "";
    this.searchFilters = {};

    // Ensure body overflow is properly reset when dashboard loads
    this.resetBodyOverflow();

    this.render();
    this.bindEvents();
    this.loadNotes();
  }

  /**
   * Reset body overflow to ensure proper scrolling
   */
  resetBodyOverflow() {
    // Remove any modal-related classes that might prevent scrolling
    document.body.classList.remove("modal-open", "overflow-hidden");

    // Force reset body overflow style
    document.body.style.overflow = "";

    // Also reset any other overflow-related styles that might interfere
    document.body.style.overflowY = "";
    document.body.style.height = "";
    document.body.style.position = "";
  }

  /**
   * Render the dashboard
   */
  render() {
    this.element = document.createElement("div");
    this.element.className =
      "dashboard min-h-screen bg-gray-50 dark:bg-gray-900";

    // Create header
    this.headerContainer = this.createHeader();
    this.element.appendChild(this.headerContainer);

    // Create main content area
    const mainContent = document.createElement("main");
    mainContent.className = "container mx-auto px-4 py-6";

    // Create search bar
    this.searchBar = this.createSearchBar();
    mainContent.appendChild(this.searchBar.getElement());

    // Create toolbar
    const toolbar = this.createToolbar();
    mainContent.appendChild(toolbar);

    // Create notes container
    this.notesContainer = this.createNotesContainer();
    mainContent.appendChild(this.notesContainer);

    // Create empty state
    this.emptyState = this.createEmptyState();
    mainContent.appendChild(this.emptyState);

    // Create loading state
    this.loadingState = this.createLoadingState();
    mainContent.appendChild(this.loadingState);

    this.element.appendChild(mainContent);

    return this.element;
  }

  /**
   * Create header with navigation and actions
   * @returns {HTMLElement} Header element
   */
  createHeader() {
    const header = document.createElement("header");
    header.className = [
      "bg-white",
      "dark:bg-gray-800",
      "shadow-sm",
      "border-b",
      "border-gray-200",
      "dark:border-gray-700",
    ].join(" ");

    const container = document.createElement("div");
    container.className = "container mx-auto px-4 py-4";

    const headerContent = document.createElement("div");
    headerContent.className = "flex items-center justify-between";

    // Logo and title
    const logoContainer = document.createElement("div");
    logoContainer.className = "flex items-center gap-3";

    const logo = document.createElement("div");
    logo.className =
      "w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center";
    logo.innerHTML = '<span class="text-white font-bold text-lg">N</span>';

    const title = document.createElement("h1");
    title.className = "text-2xl font-bold text-gray-900 dark:text-white";
    title.textContent = "Notedly";

    logoContainer.appendChild(logo);
    logoContainer.appendChild(title);

    // Actions
    const actionsContainer = document.createElement("div");
    actionsContainer.className = "flex items-center gap-3";

    // Theme toggle
    const themeToggle = this.createThemeToggle();
    actionsContainer.appendChild(themeToggle);

    // New note button
    const newNoteButton = Button.primary(
      "New Note",
      () => {
        this.createNewNote();
      },
      {
        icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
      </svg>`,
      }
    );
    actionsContainer.appendChild(newNoteButton.getElement());

    headerContent.appendChild(logoContainer);
    headerContent.appendChild(actionsContainer);
    container.appendChild(headerContent);
    header.appendChild(container);

    return header;
  }

  /**
   * Create theme toggle button
   * @returns {HTMLElement} Theme toggle button
   */
  createThemeToggle() {
    const button = document.createElement("button");
    button.className = [
      "p-2",
      "rounded-lg",
      "text-gray-500",
      "hover:text-gray-700",
      "hover:bg-gray-100",
      "dark:text-gray-400",
      "dark:hover:text-gray-200",
      "dark:hover:bg-gray-700",
      "transition-colors",
      "duration-200",
    ].join(" ");

    const updateIcon = () => {
      const isDark = themeManager.isDarkTheme();
      button.innerHTML = isDark
        ? `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
           </svg>`
        : `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
           </svg>`;
      button.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    };

    updateIcon();

    button.addEventListener("click", () => {
      console.log("Theme toggle button clicked!");
      themeManager.toggleTheme();
      updateIcon();
    });

    // Listen for theme changes
    themeManager.onThemeChange(updateIcon);

    return button;
  }

  /**
   * Create search bar
   * @returns {SearchBar} Search bar instance
   */
  createSearchBar() {
    return new SearchBar({
      placeholder: "Search notes by title, content, or tags...",
      onSearch: (query, filters) => {
        this.searchQuery = query;
        this.searchFilters = filters;
        this.filterNotes();
      },
      onFilter: (filters) => {
        this.searchFilters = filters;
        this.filterNotes();
      },
      onClear: () => {
        this.searchQuery = "";
        this.searchFilters = {};
        this.filterNotes();
      },
    });
  }

  /**
   * Create toolbar with sorting and view options
   * @returns {HTMLElement} Toolbar element
   */
  createToolbar() {
    const toolbar = document.createElement("div");
    toolbar.className = "flex items-center justify-between py-4";

    // Left side - stats
    const statsContainer = document.createElement("div");
    statsContainer.className =
      "flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400";

    const notesCount = document.createElement("span");
    notesCount.className = "notes-count";
    statsContainer.appendChild(notesCount);

    const favoritesCount = document.createElement("span");
    favoritesCount.className = "favorites-count";
    statsContainer.appendChild(favoritesCount);

    toolbar.appendChild(statsContainer);

    // Right side - controls
    const controlsContainer = document.createElement("div");
    controlsContainer.className = "flex items-center gap-3";

    // Sort dropdown
    this.sortSelect = this.createSortSelect();
    controlsContainer.appendChild(this.sortSelect);

    // View toggle
    this.viewToggle = this.createViewToggle();
    controlsContainer.appendChild(this.viewToggle);

    toolbar.appendChild(controlsContainer);

    return toolbar;
  }

  /**
   * Create sort dropdown
   * @returns {HTMLElement} Sort select element
   */
  createSortSelect() {
    const container = document.createElement("div");
    container.className = "relative";

    const select = document.createElement("select");
    select.className = [
      "px-3",
      "py-2",
      "bg-white",
      "dark:bg-gray-800",
      "border",
      "border-gray-300",
      "dark:border-gray-600",
      "rounded-lg",
      "text-sm",
      "text-gray-900",
      "dark:text-white",
      "focus:ring-2",
      "focus:ring-blue-500",
      "focus:border-blue-500",
    ].join(" ");

    const options = [
      { value: "updatedAt-desc", text: "Recently Updated" },
      { value: "updatedAt-asc", text: "Oldest Updated" },
      { value: "createdAt-desc", text: "Recently Created" },
      { value: "createdAt-asc", text: "Oldest Created" },
      { value: "title-asc", text: "Title A-Z" },
      { value: "title-desc", text: "Title Z-A" },
      { value: "category-asc", text: "Category A-Z" },
    ];

    options.forEach((option) => {
      const optionElement = document.createElement("option");
      optionElement.value = option.value;
      optionElement.textContent = option.text;
      select.appendChild(optionElement);
    });

    select.addEventListener("change", () => {
      const [sortBy, order] = select.value.split("-");
      this.currentSort = sortBy;
      this.currentSortOrder = order;
      this.sortNotes();
    });

    container.appendChild(select);
    return container;
  }

  /**
   * Create view toggle buttons
   * @returns {HTMLElement} View toggle container
   */
  createViewToggle() {
    const container = document.createElement("div");
    container.className = "flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1";

    const gridButton = document.createElement("button");
    gridButton.className = this.getViewButtonClasses(true);
    gridButton.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
      </svg>
    `;
    gridButton.title = "Grid view";
    gridButton.addEventListener("click", () => this.setView("grid"));

    const listButton = document.createElement("button");
    listButton.className = this.getViewButtonClasses(false);
    listButton.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
      </svg>
    `;
    listButton.title = "List view";
    listButton.addEventListener("click", () => this.setView("list"));

    container.appendChild(gridButton);
    container.appendChild(listButton);

    return container;
  }

  /**
   * Get view button classes
   * @param {boolean} isGrid - Whether this is the grid button
   * @returns {string} CSS classes
   */
  getViewButtonClasses(isGrid) {
    const baseClasses = ["p-2", "rounded", "transition-colors", "duration-200"];

    const isActive =
      (isGrid && this.currentView === "grid") ||
      (!isGrid && this.currentView === "list");

    if (isActive) {
      baseClasses.push(
        "bg-white",
        "dark:bg-gray-600",
        "text-blue-600",
        "dark:text-blue-400",
        "shadow-sm"
      );
    } else {
      baseClasses.push(
        "text-gray-500",
        "dark:text-gray-400",
        "hover:text-gray-700",
        "dark:hover:text-gray-200"
      );
    }

    return baseClasses.join(" ");
  }

  /**
   * Create notes container
   * @returns {HTMLElement} Notes container element
   */
  createNotesContainer() {
    const container = document.createElement("div");
    container.className = "notes-container";
    this.updateNotesContainerClasses(container);
    return container;
  }

  /**
   * Update notes container classes based on current view
   * @param {HTMLElement} container - Container element
   */
  updateNotesContainerClasses(container) {
    if (this.currentView === "grid") {
      container.className =
        "notes-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4";
    } else {
      container.className = "notes-container space-y-3";
    }
  }

  /**
   * Create empty state
   * @returns {HTMLElement} Empty state element
   */
  createEmptyState() {
    const container = document.createElement("div");
    container.className = "empty-state text-center py-12 hidden";

    const icon = document.createElement("div");
    icon.className = "mx-auto w-24 h-24 text-gray-300 dark:text-gray-600 mb-4";
    icon.innerHTML = `
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
      </svg>
    `;

    const title = document.createElement("h3");
    title.className = "text-lg font-medium text-gray-900 dark:text-white mb-2";
    title.textContent = "No notes yet";

    const description = document.createElement("p");
    description.className = "text-gray-500 dark:text-gray-400 mb-6";
    description.textContent =
      "Create your first note to get started with Notedly.";

    const createButton = Button.primary("Create Your First Note", () => {
      this.createNewNote();
    });

    container.appendChild(icon);
    container.appendChild(title);
    container.appendChild(description);
    container.appendChild(createButton.getElement());

    return container;
  }

  /**
   * Create loading state
   * @returns {HTMLElement} Loading state element
   */
  createLoadingState() {
    const container = document.createElement("div");
    container.className = "loading-state text-center py-12 hidden";

    const spinner = document.createElement("div");
    spinner.className =
      "inline-block animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4";

    const text = document.createElement("p");
    text.className = "text-gray-500 dark:text-gray-400";
    text.textContent = "Loading notes...";

    container.appendChild(spinner);
    container.appendChild(text);

    return container;
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Listen for storage changes
    window.addEventListener("storage", () => {
      this.loadNotes();
    });

    // Listen for note updates
    window.addEventListener("note:updated", (event) => {
      this.handleNoteUpdate(event.detail);
    });

    window.addEventListener("note:deleted", (event) => {
      this.handleNoteDelete(event.detail);
    });

    window.addEventListener("note:created", (event) => {
      this.handleNoteCreate(event.detail);
    });
  }

  /**
   * Load notes from storage
   */
  async loadNotes() {
    this.showLoading();

    try {
      // Simulate loading delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 300));

      this.notes = storageManager.getAllNotes();
      this.filterNotes();
      this.updateStats();
    } catch (error) {
      console.error("Failed to load notes:", error);
      this.showError("Failed to load notes. Please try again.");
    } finally {
      this.hideLoading();
    }
  }

  /**
   * Filter notes based on search query and filters
   */
  filterNotes() {
    let filtered = [...this.notes];

    // Apply search query
    if (this.searchQuery) {
      filtered = storageManager.searchNotes(this.searchQuery);
    }

    // Apply filters
    if (this.searchFilters.category) {
      filtered = filtered.filter(
        (note) => note.category === this.searchFilters.category
      );
    }

    if (this.searchFilters.favorite) {
      filtered = filtered.filter((note) => note.isFavorite);
    }

    // Handle archived filter with new options
    if (this.searchFilters.archived === "only") {
      // Show only archived notes
      filtered = filtered.filter((note) => note.isArchived);
    } else if (this.searchFilters.archived === "include") {
      // Show all notes (both active and archived) - no filtering needed
    } else {
      // Default: show only active notes (exclude archived)
      filtered = filtered.filter((note) => !note.isArchived);
    }

    if (this.searchFilters.tags && this.searchFilters.tags.length > 0) {
      filtered = filtered.filter((note) =>
        this.searchFilters.tags.some((tag) => note.tags.includes(tag))
      );
    }

    // Apply date range filter
    if (this.searchFilters.dateRange) {
      // Implementation for date range filtering would go here
    }

    this.filteredNotes = filtered;
    this.sortNotes();
  }

  /**
   * Sort notes based on current sort settings
   */
  sortNotes() {
    this.filteredNotes.sort((a, b) => {
      let valueA, valueB;

      switch (this.currentSort) {
        case "title":
          valueA = a.title.toLowerCase();
          valueB = b.title.toLowerCase();
          break;
        case "category":
          valueA = a.category;
          valueB = b.category;
          break;
        case "createdAt":
        case "updatedAt":
          valueA = new Date(a[this.currentSort]);
          valueB = new Date(b[this.currentSort]);
          break;
        default:
          valueA = a.updatedAt;
          valueB = b.updatedAt;
      }

      if (this.currentSortOrder === "asc") {
        return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
      } else {
        return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
      }
    });

    this.renderNotes();
  }

  /**
   * Render notes in the container
   */
  renderNotes() {
    // Clear existing cards
    this.noteCards.forEach((card) => card.destroy());
    this.noteCards = [];
    this.notesContainer.innerHTML = "";

    // Show empty state if no notes
    if (this.filteredNotes.length === 0) {
      this.showEmptyState();
      return;
    }

    this.hideEmptyState();

    // Create note cards
    this.filteredNotes.forEach((note) => {
      const noteCard = new NoteCard(note, {
        compact: this.currentView === "list",
        onClick: (note) => this.openNote(note),
        onEdit: (note) => this.editNote(note),
        onDelete: (note) => this.deleteNote(note),
        onFavorite: (note) => this.toggleFavorite(note),
        onArchive: (note) => this.toggleArchive(note),
      });

      this.noteCards.push(noteCard);
      this.notesContainer.appendChild(noteCard.getElement());
    });

    // Highlight search terms
    if (this.searchQuery) {
      this.noteCards.forEach((card) => {
        card.highlight(this.searchQuery);
      });
    }
  }

  /**
   * Update statistics display
   */
  updateStats() {
    const notesCount = this.element.querySelector(".notes-count");
    const favoritesCount = this.element.querySelector(".favorites-count");

    if (notesCount) {
      const total = this.notes.length;
      const filtered = this.filteredNotes.length;
      notesCount.textContent =
        filtered === total ? `${total} notes` : `${filtered} of ${total} notes`;
    }

    if (favoritesCount) {
      const favorites = this.notes.filter((note) => note.isFavorite).length;
      favoritesCount.textContent = `${favorites} favorites`;
    }
  }

  /**
   * Set view mode
   * @param {string} view - View mode ('grid' or 'list')
   */
  setView(view) {
    this.currentView = view;
    this.updateNotesContainerClasses(this.notesContainer);

    // Update view toggle buttons
    const viewToggle = this.element.querySelector(".flex.bg-gray-100");
    if (viewToggle) {
      const buttons = viewToggle.querySelectorAll("button");
      buttons[0].className = this.getViewButtonClasses(true);
      buttons[1].className = this.getViewButtonClasses(false);
    }

    this.renderNotes();
  }

  /**
   * Create new note
   */
  createNewNote() {
    const newNote = new Note({
      title: "Untitled Note",
      content: "",
      category: "personal",
    });

    if (storageManager.saveNote(newNote)) {
      router.navigate(`/editor/${newNote.id}`);
    } else {
      this.showError("Failed to create note. Please try again.");
    }
  }

  /**
   * Open note for viewing
   * @param {Note} note - Note to open
   */
  openNote(note) {
    router.navigate(`/editor/${note.id}`);
  }

  /**
   * Edit note
   * @param {Note} note - Note to edit
   */
  editNote(note) {
    router.navigate(`/editor/${note.id}`);
  }

  /**
   * Delete note with confirmation
   * @param {Note} note - Note to delete
   */
  deleteNote(note) {
    const modal = Modal.confirm({
      title: "Delete Note",
      content: `Are you sure you want to delete "${note.title}"? This action cannot be undone.`,
      onConfirm: () => {
        if (storageManager.deleteNote(note.id)) {
          // Ensure proper cleanup before reloading notes
          modal.destroy();

          // Add a small delay to ensure modal cleanup is complete
          setTimeout(() => {
            // Force reset body overflow after modal closes
            this.resetBodyOverflow();

            // Reload notes and show success message
            this.loadNotes();
            this.showSuccess("Note deleted successfully.");
          }, 100);
        } else {
          this.showError("Failed to delete note. Please try again.");
          modal.destroy();
        }
      },
      onCancel: () => {
        modal.destroy();
      },
    });

    modal.show();
  }

  /**
   * Toggle note favorite status
   * @param {Note} note - Note to toggle
   */
  toggleFavorite(note) {
    note.toggleFavorite();
    if (storageManager.saveNote(note)) {
      this.loadNotes();
    } else {
      this.showError("Failed to update note. Please try again.");
    }
  }

  /**
   * Toggle note archive status
   * @param {Note} note - Note to toggle
   */
  toggleArchive(note) {
    note.toggleArchive();
    if (storageManager.saveNote(note)) {
      this.loadNotes();
      const action = note.isArchived ? "archived" : "unarchived";
      this.showSuccess(`Note ${action} successfully.`);
    } else {
      this.showError("Failed to update note. Please try again.");
    }
  }

  /**
   * Handle note update event
   * @param {Object} detail - Event detail
   */
  handleNoteUpdate(detail) {
    this.loadNotes();
  }

  /**
   * Handle note delete event
   * @param {Object} detail - Event detail
   */
  handleNoteDelete(detail) {
    this.loadNotes();
  }

  /**
   * Handle note create event
   * @param {Object} detail - Event detail
   */
  handleNoteCreate(detail) {
    this.loadNotes();
  }

  /**
   * Show loading state
   */
  showLoading() {
    this.loadingState.classList.remove("hidden");
    this.notesContainer.classList.add("hidden");
    this.emptyState.classList.add("hidden");
  }

  /**
   * Hide loading state
   */
  hideLoading() {
    this.loadingState.classList.add("hidden");
    this.notesContainer.classList.remove("hidden");
  }

  /**
   * Show empty state
   */
  showEmptyState() {
    this.emptyState.classList.remove("hidden");
    this.notesContainer.classList.add("hidden");
  }

  /**
   * Hide empty state
   */
  hideEmptyState() {
    this.emptyState.classList.add("hidden");
    this.notesContainer.classList.remove("hidden");
  }

  /**
   * Show success message
   * @param {string} message - Success message
   */
  showSuccess(message) {
    // Implementation for success toast/notification
    console.log("Success:", message);
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Implementation for error toast/notification
    console.error("Error:", message);
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Dashboard element
   */
  getElement() {
    return this.element;
  }

  /**
   * Destroy the dashboard
   */
  destroy() {
    // Clean up event listeners
    window.removeEventListener("storage", this.loadNotes);
    window.removeEventListener("note:updated", this.handleNoteUpdate);
    window.removeEventListener("note:deleted", this.handleNoteDelete);
    window.removeEventListener("note:created", this.handleNoteCreate);

    // Destroy components
    if (this.searchBar) {
      this.searchBar.destroy();
    }

    this.noteCards.forEach((card) => card.destroy());
    this.noteCards = [];

    // Remove from DOM
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }

    this.element = null;
  }
}

export default Dashboard;
