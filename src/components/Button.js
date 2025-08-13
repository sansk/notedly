/**
 * Button Component for Notedly Application
 * Reusable button component with various styles and states
 */

export class Button {
  constructor(options = {}) {
    this.options = {
      text: options.text || "Button",
      type: options.type || "button", // button, submit, reset
      variant: options.variant || "primary", // primary, secondary, outline, ghost, danger
      size: options.size || "medium", // small, medium, large
      icon: options.icon || null,
      iconPosition: options.iconPosition || "left", // left, right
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

    // Apply base classes
    this.element.className = this.getButtonClasses();

    // Set content
    this.updateContent();

    // Set attributes
    this.updateAttributes();

    // Add event listeners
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

    // Size classes
    const sizeClasses = {
      small: ["px-3", "py-1.5", "text-sm"],
      medium: ["px-4", "py-2", "text-sm"],
      large: ["px-6", "py-3", "text-base"],
    };

    // Variant classes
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
      ghost: [
        "bg-transparent",
        "text-gray-700",
        "hover:bg-gray-100",
        "focus:ring-gray-500",
        "dark:text-gray-300",
        "dark:hover:bg-gray-800",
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

    // Full width class
    const fullWidthClass = this.options.fullWidth ? ["w-full"] : [];

    // Combine all classes
    const allClasses = [
      ...baseClasses,
      ...sizeClasses[this.options.size],
      ...variantClasses[this.options.variant],
      ...fullWidthClass,
    ];

    // Add custom classes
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

    // Create content container
    const content = document.createElement("span");
    content.className = "flex items-center gap-2";

    // Add loading spinner if loading
    if (this.options.loading) {
      this.loadingSpinner = this.createLoadingSpinner();
      content.appendChild(this.loadingSpinner);
    }

    // Add icon if provided and not loading
    if (this.options.icon && !this.options.loading) {
      const icon = this.createIcon();
      if (this.options.iconPosition === "left") {
        content.appendChild(icon);
      }
    }

    // Add text
    if (this.options.text) {
      const textSpan = document.createElement("span");
      textSpan.textContent = this.options.text;
      content.appendChild(textSpan);
    }

    // Add icon on right if specified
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
      // If icon is a string, treat it as HTML
      icon.innerHTML = this.options.icon;
    } else if (this.options.icon instanceof HTMLElement) {
      // If icon is an element, clone it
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
   * Update button options
   * @param {Object} newOptions - New options to merge
   */
  update(newOptions) {
    this.options = { ...this.options, ...newOptions };

    // Update classes
    this.element.className = this.getButtonClasses();

    // Update content
    this.updateContent();

    // Update attributes
    this.updateAttributes();
  }

  /**
   * Set loading state
   * @param {boolean} loading - Loading state
   */
  setLoading(loading) {
    this.update({ loading });
  }

  /**
   * Set disabled state
   * @param {boolean} disabled - Disabled state
   */
  setDisabled(disabled) {
    this.update({ disabled });
  }

  /**
   * Set button text
   * @param {string} text - New text
   */
  setText(text) {
    this.update({ text });
  }

  /**
   * Set button variant
   * @param {string} variant - New variant
   */
  setVariant(variant) {
    this.update({ variant });
  }

  /**
   * Get the DOM element
   * @returns {HTMLElement} Button element
   */
  getElement() {
    return this.element;
  }

  /**
   * Focus the button
   */
  focus() {
    if (this.element) {
      this.element.focus();
    }
  }

  /**
   * Blur the button
   */
  blur() {
    if (this.element) {
      this.element.blur();
    }
  }

  /**
   * Destroy the button
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
    this.loadingSpinner = null;
  }

  /**
   * Static method to create a button quickly
   * @param {Object} options - Button options
   * @returns {Button} Button instance
   */
  static create(options) {
    return new Button(options);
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

  static ghost(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "ghost", ...options });
  }

  static danger(text, onClick, options = {}) {
    return new Button({ text, onClick, variant: "danger", ...options });
  }

  static icon(icon, onClick, options = {}) {
    return new Button({ icon, onClick, text: "", ...options });
  }
}

export default Button;
