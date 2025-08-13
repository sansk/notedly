/**
 * Date Utilities for Notedly Application
 * Provides date formatting and manipulation functions
 */

export class DateUtils {
  /**
   * Format date for display in note cards
   * @param {string|Date} date - ISO date string or Date object
   * @returns {string} Formatted date string
   */
  static formatDate(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;

    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return "Invalid Date";
    }

    const now = new Date();
    const diffInMs = now - dateObj;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    // Less than 1 minute ago
    if (diffInMinutes < 1) {
      return "Just now";
    }

    // Less than 1 hour ago
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes === 1 ? "" : "s"} ago`;
    }

    // Less than 24 hours ago
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours === 1 ? "" : "s"} ago`;
    }

    // Less than 7 days ago
    if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays === 1 ? "" : "s"} ago`;
    }

    // More than 7 days ago - show actual date
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  /**
   * Format date for detailed view
   * @param {string|Date} date - ISO date string or Date object
   * @returns {string} Detailed formatted date string
   */
  static formatDetailedDate(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;

    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return "Invalid Date";
    }

    return dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * Format date for input fields (YYYY-MM-DD)
   * @param {string|Date} date - ISO date string or Date object
   * @returns {string} Date in YYYY-MM-DD format
   */
  static formatForInput(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;

    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return "";
    }

    return dateObj.toISOString().split("T")[0];
  }

  /**
   * Get relative time string (e.g., "2 hours ago", "in 3 days")
   * @param {string|Date} date - ISO date string or Date object
   * @returns {string} Relative time string
   */
  static getRelativeTime(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;

    if (!(dateObj instanceof Date) || isNaN(dateObj)) {
      return "Invalid Date";
    }

    const now = new Date();
    const diffInMs = dateObj - now;
    const absDiffInMs = Math.abs(diffInMs);

    const minute = 1000 * 60;
    const hour = minute * 60;
    const day = hour * 24;
    const week = day * 7;
    const month = day * 30;
    const year = day * 365;

    const isFuture = diffInMs > 0;
    const prefix = isFuture ? "in " : "";
    const suffix = isFuture ? "" : " ago";

    if (absDiffInMs < minute) {
      return "just now";
    } else if (absDiffInMs < hour) {
      const minutes = Math.floor(absDiffInMs / minute);
      return `${prefix}${minutes} minute${minutes === 1 ? "" : "s"}${suffix}`;
    } else if (absDiffInMs < day) {
      const hours = Math.floor(absDiffInMs / hour);
      return `${prefix}${hours} hour${hours === 1 ? "" : "s"}${suffix}`;
    } else if (absDiffInMs < week) {
      const days = Math.floor(absDiffInMs / day);
      return `${prefix}${days} day${days === 1 ? "" : "s"}${suffix}`;
    } else if (absDiffInMs < month) {
      const weeks = Math.floor(absDiffInMs / week);
      return `${prefix}${weeks} week${weeks === 1 ? "" : "s"}${suffix}`;
    } else if (absDiffInMs < year) {
      const months = Math.floor(absDiffInMs / month);
      return `${prefix}${months} month${months === 1 ? "" : "s"}${suffix}`;
    } else {
      const years = Math.floor(absDiffInMs / year);
      return `${prefix}${years} year${years === 1 ? "" : "s"}${suffix}`;
    }
  }

  /**
   * Check if date is today
   * @param {string|Date} date - ISO date string or Date object
   * @returns {boolean}
   */
  static isToday(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    const today = new Date();

    return dateObj.toDateString() === today.toDateString();
  }

  /**
   * Check if date is yesterday
   * @param {string|Date} date - ISO date string or Date object
   * @returns {boolean}
   */
  static isYesterday(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    return dateObj.toDateString() === yesterday.toDateString();
  }

  /**
   * Check if date is this week
   * @param {string|Date} date - ISO date string or Date object
   * @returns {boolean}
   */
  static isThisWeek(date) {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    const now = new Date();

    // Get start of this week (Sunday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    // Get end of this week (Saturday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return dateObj >= startOfWeek && dateObj <= endOfWeek;
  }

  /**
   * Get start of day for a given date
   * @param {string|Date} date - ISO date string or Date object
   * @returns {Date} Start of day
   */
  static getStartOfDay(date) {
    const dateObj = typeof date === "string" ? new Date(date) : new Date(date);
    dateObj.setHours(0, 0, 0, 0);
    return dateObj;
  }

  /**
   * Get end of day for a given date
   * @param {string|Date} date - ISO date string or Date object
   * @returns {Date} End of day
   */
  static getEndOfDay(date) {
    const dateObj = typeof date === "string" ? new Date(date) : new Date(date);
    dateObj.setHours(23, 59, 59, 999);
    return dateObj;
  }

  /**
   * Parse date range string (e.g., "last 7 days", "this month")
   * @param {string} range - Range string
   * @returns {Object} { start: Date, end: Date }
   */
  static parseDateRange(range) {
    const now = new Date();
    const today = this.getStartOfDay(now);

    switch (range.toLowerCase()) {
      case "today":
        return {
          start: this.getStartOfDay(now),
          end: this.getEndOfDay(now),
        };

      case "yesterday":
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        return {
          start: yesterday,
          end: this.getEndOfDay(yesterday),
        };

      case "last 7 days":
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        return {
          start: weekAgo,
          end: this.getEndOfDay(now),
        };

      case "last 30 days":
        const monthAgo = new Date(today);
        monthAgo.setDate(today.getDate() - 30);
        return {
          start: monthAgo,
          end: this.getEndOfDay(now),
        };

      case "this month":
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          start: startOfMonth,
          end: this.getEndOfDay(now),
        };

      case "last month":
        const startOfLastMonth = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1
        );
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          start: startOfLastMonth,
          end: this.getEndOfDay(endOfLastMonth),
        };

      default:
        // Default to all time
        return {
          start: new Date(0), // Unix epoch
          end: this.getEndOfDay(now),
        };
    }
  }

  /**
   * Sort dates in ascending or descending order
   * @param {Array} dates - Array of date strings or Date objects
   * @param {string} order - 'asc' or 'desc'
   * @returns {Array} Sorted dates
   */
  static sortDates(dates, order = "desc") {
    return dates.sort((a, b) => {
      const dateA = typeof a === "string" ? new Date(a) : a;
      const dateB = typeof b === "string" ? new Date(b) : b;

      if (order === "asc") {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    });
  }

  /**
   * Get current timestamp in ISO format
   * @returns {string} Current timestamp
   */
  static now() {
    return new Date().toISOString();
  }

  /**
   * Check if a date string is valid ISO format
   * @param {string} dateString
   * @returns {boolean}
   */
  static isValidISODate(dateString) {
    if (typeof dateString !== "string") return false;
    const date = new Date(dateString);
    return (
      date instanceof Date && !isNaN(date) && date.toISOString() === dateString
    );
  }
}

export default DateUtils;
