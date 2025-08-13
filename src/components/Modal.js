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
      size: options.size || "medium", // small, medium, large, full
      closable: options.closable !== false, // Default true
      backdrop: options.backdrop !== false, // Default true
      keyboard: options.keyboard !== false, // Default true (ESC to close)
      animation: options.animation !== false, // Default true
      className: options.className || "",
      onShow: options.onShow || null,
      onHide: options.onHide || null,
      onConfirm: options.onConfirm || null,
      onCancel: options.onCancel || null,
      buttons: options.buttons || null, // Array of button configs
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
    // Create modal container
    this.element = document.createElement("div");
    this.element.className = this.getModalClasses();
    this.element.setAttribute("role", "dialog");
    this.element.setAttribute("aria-modal", "true");
    this.element.style.display = "none";

    // Create backdrop
    if (this.options.backdrop) {
      this.backdrop = document.createElement("div");
      this.backdrop.className =
        "fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300";
      this.element.appendChild(this.backdrop);
    }

    // Create dialog container
    this.dialog = document.createElement("div");
    this.dialog.className = this.getDialogClasses();

    // Create modal content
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

    // Size classes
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

    // Create header
    if (this.options.title || this.options.closable) {
      const header = this.createHeader();
      content.appendChild(header);
    }

    // Create body
    const body = this.createBody();
    content.appendChild(body);

    // Create footer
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

    // Title
    if (this.options.title) {
      const title = document.createElement("h3");
      title.className = "text-lg font-semibold text-gray-900 dark:text-white";
      title.textContent = this.options.title;
      header.appendChild(title);
    }

    // Close button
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

    // Custom buttons
    if (this.options.buttons && Array.isArray(this.options.buttons)) {
      this.options.buttons.forEach((buttonConfig) => {
        const button = new Button(buttonConfig);
        footer.appendChild(button.getElement());
      });
    } else {
      // Default buttons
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
    // Backdrop click to close
    if (this.backdrop && this.options.backdrop) {
      this.backdrop.addEventListener("click", () => this.hide());
    }

    // Keyboard events
    if (this.options.keyboard) {
      this.handleKeydown = this.handleKeydown.bind(this);
    }

    // Prevent dialog click from closing modal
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

    // Handle tab navigation (trap focus)
    if (event.key === "Tab") {
      this.handleTabNavigation(event);
    }
  }

  /**
   * Handle tab navigation to trap focus within modal
   * @param {KeyboardEvent} event
   */
  handleTabNavigation(event) {
    if (this.focusableElements.length === 0) return;

    const firstElement = this.focusableElements[0];
    const lastElement =
      this.focusableElements[this.focusableElements.length - 1];

    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  }

  /**
   * Get focusable elements within the modal
   */
  updateFocusableElements() {
    const focusableSelectors = [
      "button:not([disabled])",
      "input:not([disabled])",
      "textarea:not([disabled])",
      "select:not([disabled])",
      "a[href]",
      '[tabindex]:not([tabindex="-1"])',
    ];

    this.focusableElements = Array.from(
      this.element.querySelectorAll(focusableSelectors.join(", "))
    );
  }

  /**
   * Show the modal
   */
  show() {
    if (this.isVisible) return;

    // Store previously active element
    this.previousActiveElement = document.activeElement;

    // Add to DOM if not already added
    if (!this.element.parentNode) {
      document.body.appendChild(this.element);
    }

    // Show modal
    this.element.style.display = "flex";

    // Add body class to prevent scrolling
    document.body.classList.add("modal-open", "overflow-hidden");

    // Trigger animation
    requestAnimationFrame(() => {
      const content = this.element.querySelector(".modal-content");
      if (content) {
        content.classList.remove("scale-95", "opacity-0");
        content.classList.add("scale-100", "opacity-100");
      }
    });

    // Update focusable elements and focus first one
    this.updateFocusableElements();
    if (this.focusableElements.length > 0) {
      this.focusableElements[0].focus();
    }

    // Add keyboard listener
    if (this.options.keyboard) {
      document.addEventListener("keydown", this.handleKeydown);
    }

    this.isVisible = true;

    // Call onShow callback
    if (this.options.onShow) {
      this.options.onShow();
    }

    // Emit show event
    this.element.dispatchEvent(new CustomEvent("modal:show"));
  }

  /**
   * Hide the modal
   */
  hide() {
    if (!this.isVisible || !this.element) return;

    const content = this.element.querySelector(".modal-content");

    if (this.options.animation && content) {
      // Animate out
      content.classList.remove("scale-100", "opacity-100");
      content.classList.add("scale-95", "opacity-0");

      // Wait for animation to complete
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

    // Remove body class - ensure overflow is properly restored
    document.body.classList.remove("modal-open", "overflow-hidden");

    // Force body style reset to ensure scrolling works
    document.body.style.overflow = "";

    // Remove keyboard listener
    if (this.options.keyboard) {
      document.removeEventListener("keydown", this.handleKeydown);
    }

    // Restore focus
    if (this.previousActiveElement) {
      this.previousActiveElement.focus();
      this.previousActiveElement = null;
    }

    this.isVisible = false;

    // Call onHide callback
    if (this.options.onHide) {
      this.options.onHide();
    }

    // Emit hide event
    if (this.element) {
      this.element.dispatchEvent(new CustomEvent("modal:hide"));
    }
  }

  /**
   * Toggle modal visibility
   */
  toggle() {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Update modal content
   * @param {Object} options - New options
   */
  update(options) {
    this.options = { ...this.options, ...options };

    // Re-render content
    const newContent = this.createModalContent();
    this.dialog.innerHTML = "";
    this.dialog.appendChild(newContent);

    // Update focusable elements
    if (this.isVisible) {
      this.updateFocusableElements();
    }
  }

  /**
   * Set modal title
   * @param {string} title - New title
   */
  setTitle(title) {
    this.update({ title });
  }

  /**
   * Set modal content
   * @param {string|HTMLElement} content - New content
   */
  setContent(content) {
    this.update({ content });
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Modal element
   */
  getElement() {
    return this.element;
  }

  /**
   * Check if modal is visible
   * @returns {boolean} Visibility state
   */
  isOpen() {
    return this.isVisible;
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

  /**
   * Static method to create alert modal
   * @param {Object} options - Modal options
   * @returns {Modal} Modal instance
   */
  static alert(options) {
    return new Modal({
      size: "small",
      ...options,
      buttons: [
        {
          text: "OK",
          variant: "primary",
          onClick: () => {
            if (options.onConfirm) options.onConfirm();
          },
        },
      ],
    });
  }
}

export default Modal;
