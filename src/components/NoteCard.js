/**
 * NoteCard Component for Notedly Application
 * Displays individual note cards in the dashboard
 */

import DateUtils from "../utils/DateUtils.js";
import Button from "./Button.js";

export class NoteCard {
  constructor(note, options = {}) {
    this.note = note;
    this.options = {
      showActions: options.showActions !== false, // Default true
      showCategory: options.showCategory !== false, // Default true
      showTags: options.showTags !== false, // Default true
      showPreview: options.showPreview !== false, // Default true
      showDate: options.showDate !== false, // Default true
      showFavorite: options.showFavorite !== false, // Default true
      compact: options.compact || false,
      onClick: options.onClick || null,
      onEdit: options.onEdit || null,
      onDelete: options.onDelete || null,
      onFavorite: options.onFavorite || null,
      onArchive: options.onArchive || null,
      ...options,
    };

    this.element = null;
    this.actionButtons = [];
    this.render();
  }

  /**
   * Render the note card
   */
  render() {
    this.element = document.createElement("div");
    this.element.className = this.getCardClasses();
    this.element.setAttribute("data-note-id", this.note.id);

    // Add click handler for the entire card
    if (this.options.onClick) {
      this.element.addEventListener("click", (e) => {
        // Don't trigger if clicking on action buttons
        if (!e.target.closest(".note-actions")) {
          this.options.onClick(this.note, e);
        }
      });
      this.element.style.cursor = "pointer";
    }

    // Create card content
    this.element.appendChild(this.createHeader());
    this.element.appendChild(this.createBody());
    this.element.appendChild(this.createFooter());

    return this.element;
  }

  /**
   * Get CSS classes for the card
   * @returns {string} CSS classes
   */
  getCardClasses() {
    const baseClasses = [
      "note-card",
      "bg-white",
      "dark:bg-gray-800",
      "rounded-lg",
      "shadow-sm",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "hover:shadow-md",
      "hover:border-gray-300",
      "dark:hover:border-gray-600",
      "transition-all",
      "duration-200",
      "overflow-hidden",
    ];

    // Add compact classes if needed
    if (this.options.compact) {
      baseClasses.push("p-3");
    } else {
      baseClasses.push("p-4");
    }

    // Add favorite styling
    if (this.note.isFavorite) {
      baseClasses.push("ring-2", "ring-yellow-200", "dark:ring-yellow-800");
    }

    // Add archived styling
    if (this.note.isArchived) {
      baseClasses.push("opacity-75");
    }

    return baseClasses.join(" ");
  }

  /**
   * Create card header
   * @returns {HTMLElement} Header element
   */
  createHeader() {
    const header = document.createElement("div");
    header.className = "note-header flex items-start justify-between mb-2";

    // Title and category container
    const titleContainer = document.createElement("div");
    titleContainer.className = "flex-1 min-w-0";

    // Title
    const title = document.createElement("h3");
    title.className = [
      "text-lg",
      "font-semibold",
      "text-gray-900",
      "dark:text-white",
      "truncate",
      "mb-1",
    ].join(" ");
    title.textContent = this.note.title;
    title.title = this.note.title; // Tooltip for truncated text
    titleContainer.appendChild(title);

    // Category badge
    if (this.options.showCategory) {
      const categoryBadge = this.createCategoryBadge();
      titleContainer.appendChild(categoryBadge);
    }

    header.appendChild(titleContainer);

    // Actions and favorite
    const actionsContainer = document.createElement("div");
    actionsContainer.className = "flex items-center gap-2 ml-2";

    // Favorite button
    if (this.options.showFavorite) {
      const favoriteButton = this.createFavoriteButton();
      actionsContainer.appendChild(favoriteButton);
    }

    // Actions dropdown
    if (this.options.showActions) {
      const actionsButton = this.createActionsButton();
      actionsContainer.appendChild(actionsButton);
    }

    header.appendChild(actionsContainer);

    return header;
  }

  /**
   * Create category badge
   * @returns {HTMLElement} Category badge element
   */
  createCategoryBadge() {
    const badge = document.createElement("span");
    badge.className = this.getCategoryClasses();
    badge.textContent =
      this.note.category.charAt(0).toUpperCase() + this.note.category.slice(1);
    return badge;
  }

  /**
   * Get category badge classes
   * @returns {string} CSS classes
   */
  getCategoryClasses() {
    const baseClasses = [
      "inline-flex",
      "items-center",
      "px-2",
      "py-1",
      "rounded-full",
      "text-xs",
      "font-medium",
    ];

    // Category-specific colors
    const categoryColors = {
      work: [
        "bg-blue-100",
        "text-blue-800",
        "dark:bg-blue-900",
        "dark:text-blue-200",
      ],
      personal: [
        "bg-green-100",
        "text-green-800",
        "dark:bg-green-900",
        "dark:text-green-200",
      ],
      ideas: [
        "bg-purple-100",
        "text-purple-800",
        "dark:bg-purple-900",
        "dark:text-purple-200",
      ],
      research: [
        "bg-orange-100",
        "text-orange-800",
        "dark:bg-orange-900",
        "dark:text-orange-200",
      ],
    };

    const colors =
      categoryColors[this.note.category] || categoryColors.personal;
    return [...baseClasses, ...colors].join(" ");
  }

  /**
   * Create favorite button
   * @returns {HTMLElement} Favorite button element
   */
  createFavoriteButton() {
    const button = document.createElement("button");
    button.className = [
      "p-1",
      "rounded",
      "hover:bg-gray-100",
      "dark:hover:bg-gray-700",
      "transition-colors",
      "duration-200",
    ].join(" ");

    const icon = this.note.isFavorite ? "★" : "☆";
    const color = this.note.isFavorite ? "text-yellow-500" : "text-gray-400";

    button.innerHTML = `<span class="${color} text-lg">${icon}</span>`;
    button.title = this.note.isFavorite
      ? "Remove from favorites"
      : "Add to favorites";

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.options.onFavorite) {
        this.options.onFavorite(this.note);
      }
    });

    return button;
  }

  /**
   * Create actions button
   * @returns {HTMLElement} Actions button element
   */
  createActionsButton() {
    const button = document.createElement("button");
    button.className = [
      "note-actions",
      "p-1",
      "rounded",
      "hover:bg-gray-100",
      "dark:hover:bg-gray-700",
      "transition-colors",
      "duration-200",
    ].join(" ");

    button.innerHTML = `
      <svg class="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"></path>
      </svg>
    `;
    button.title = "More actions";

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showActionsMenu(e);
    });

    return button;
  }

  /**
   * Show actions menu
   * @param {Event} event - Click event
   */
  showActionsMenu(event) {
    // Create dropdown menu
    const menu = document.createElement("div");
    menu.className = [
      "absolute",
      "right-0",
      "mt-2",
      "w-48",
      "bg-white",
      "dark:bg-gray-800",
      "rounded-md",
      "shadow-lg",
      "border",
      "border-gray-200",
      "dark:border-gray-700",
      "z-10",
    ].join(" ");

    // Menu items
    const menuItems = [
      {
        text: "Edit",
        icon: "✏️",
        action: () => this.options.onEdit && this.options.onEdit(this.note),
      },
      {
        text: this.note.isArchived ? "Unarchive" : "Archive",
        icon: this.note.isArchived ? "📤" : "📥",
        action: () =>
          this.options.onArchive && this.options.onArchive(this.note),
      },
      {
        text: "Delete",
        icon: "🗑️",
        action: () => this.options.onDelete && this.options.onDelete(this.note),
        danger: true,
      },
    ];

    menuItems.forEach((item) => {
      const menuItem = document.createElement("button");
      menuItem.className = [
        "w-full",
        "text-left",
        "px-4",
        "py-2",
        "text-sm",
        "hover:bg-gray-100",
        "dark:hover:bg-gray-700",
        "flex",
        "items-center",
        "gap-2",
        item.danger
          ? "text-red-600 dark:text-red-400"
          : "text-gray-700 dark:text-gray-300",
      ].join(" ");

      menuItem.innerHTML = `<span>${item.icon}</span> ${item.text}`;
      menuItem.addEventListener("click", () => {
        item.action();
        document.body.removeChild(menu);
      });

      menu.appendChild(menuItem);
    });

    // Position menu
    const rect = event.target.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.top = `${rect.bottom + 5}px`;
    menu.style.right = `${window.innerWidth - rect.right}px`;

    // Add to body
    document.body.appendChild(menu);

    // Close menu when clicking outside
    const closeMenu = (e) => {
      if (menu && menu.parentNode && !menu.contains(e.target)) {
        document.body.removeChild(menu);
        document.removeEventListener("click", closeMenu);
      }
    };

    setTimeout(() => {
      document.addEventListener("click", closeMenu);
    }, 0);
  }

  /**
   * Create card body
   * @returns {HTMLElement} Body element
   */
  createBody() {
    const body = document.createElement("div");
    body.className = "note-body mb-3";

    // Content preview
    if (this.options.showPreview) {
      const preview = document.createElement("p");
      preview.className = [
        "text-gray-600",
        "dark:text-gray-400",
        "text-sm",
        "line-clamp-3",
        "mb-2",
      ].join(" ");
      preview.textContent = this.note.getPreview();
      body.appendChild(preview);
    }

    // Tags
    if (this.options.showTags && this.note.tags.length > 0) {
      const tagsContainer = this.createTagsContainer();
      body.appendChild(tagsContainer);
    }

    return body;
  }

  /**
   * Create tags container
   * @returns {HTMLElement} Tags container element
   */
  createTagsContainer() {
    const container = document.createElement("div");
    container.className = "flex flex-wrap gap-1";

    this.note.tags.slice(0, 3).forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.className = [
        "inline-flex",
        "items-center",
        "px-2",
        "py-1",
        "rounded",
        "text-xs",
        "bg-gray-100",
        "text-gray-700",
        "dark:bg-gray-700",
        "dark:text-gray-300",
      ].join(" ");
      tagElement.textContent = `#${tag}`;
      container.appendChild(tagElement);
    });

    // Show "+X more" if there are more tags
    if (this.note.tags.length > 3) {
      const moreTag = document.createElement("span");
      moreTag.className = [
        "inline-flex",
        "items-center",
        "px-2",
        "py-1",
        "rounded",
        "text-xs",
        "bg-gray-200",
        "text-gray-600",
        "dark:bg-gray-600",
        "dark:text-gray-400",
      ].join(" ");
      moreTag.textContent = `+${this.note.tags.length - 3} more`;
      container.appendChild(moreTag);
    }

    return container;
  }

  /**
   * Create card footer
   * @returns {HTMLElement} Footer element
   */
  createFooter() {
    const footer = document.createElement("div");
    footer.className =
      "note-footer flex items-center justify-between text-xs text-gray-500 dark:text-gray-400";

    // Left side - editor type and word count
    const leftInfo = document.createElement("div");
    leftInfo.className = "flex items-center gap-2";

    // Editor type indicator
    const editorType = document.createElement("span");
    editorType.className = "flex items-center gap-1";
    editorType.innerHTML = `${this.getEditorIcon()} ${this.note.editorType}`;
    leftInfo.appendChild(editorType);

    // Word count
    const wordCount = document.createElement("span");
    wordCount.textContent = `${this.note.getWordCount()} words`;
    leftInfo.appendChild(wordCount);

    footer.appendChild(leftInfo);

    // Right side - dates
    if (this.options.showDate) {
      const dateInfo = document.createElement("div");
      dateInfo.className = "text-right";

      const updatedDate = document.createElement("div");
      updatedDate.textContent = DateUtils.formatDate(this.note.updatedAt);
      updatedDate.title = `Updated: ${DateUtils.formatDetailedDate(
        this.note.updatedAt
      )}`;
      dateInfo.appendChild(updatedDate);

      if (this.note.createdAt !== this.note.updatedAt) {
        const createdDate = document.createElement("div");
        createdDate.className = "text-gray-400 dark:text-gray-500";
        createdDate.textContent = `Created ${DateUtils.formatDate(
          this.note.createdAt
        )}`;
        createdDate.title = `Created: ${DateUtils.formatDetailedDate(
          this.note.createdAt
        )}`;
        dateInfo.appendChild(createdDate);
      }

      footer.appendChild(dateInfo);
    }

    return footer;
  }

  /**
   * Get editor type icon
   * @returns {string} Icon HTML
   */
  getEditorIcon() {
    const icons = {
      markdown: "📝",
      richtext: "📄",
      block: "🧱",
    };
    return icons[this.note.editorType] || "📝";
  }

  /**
   * Update the card with new note data
   * @param {Note} note - Updated note
   */
  update(note) {
    this.note = note;

    // Re-render the card
    const newElement = this.render();
    if (this.element.parentNode) {
      this.element.parentNode.replaceChild(newElement, this.element);
    }
  }

  /**
   * Highlight search terms in the card
   * @param {string} searchTerm - Term to highlight
   */
  highlight(searchTerm) {
    if (!searchTerm) return;

    const textElements = this.element.querySelectorAll("h3, p");
    textElements.forEach((element) => {
      const text = element.textContent;
      const regex = new RegExp(`(${searchTerm})`, "gi");
      const highlightedText = text.replace(
        regex,
        '<mark class="bg-yellow-200 dark:bg-yellow-800">$1</mark>'
      );

      if (highlightedText !== text) {
        element.innerHTML = highlightedText;
      }
    });
  }

  /**
   * Remove highlights from the card
   */
  removeHighlight() {
    const marks = this.element.querySelectorAll("mark");
    marks.forEach((mark) => {
      mark.outerHTML = mark.textContent;
    });
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Card element
   */
  getElement() {
    return this.element;
  }

  /**
   * Destroy the card
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this.actionButtons = [];
  }
}

export default NoteCard;
