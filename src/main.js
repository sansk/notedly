/**
 * Main entry point for Notedly Application
 * Initializes the application and starts the router
 */

import "./style.css";
import notesApp from "./app/NotesApp.js";

// Initialize the application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Starting Notedly application...");

  // The NotesApp is already initialized as a singleton
  // and will handle routing and view management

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
  // Could trigger sync operations here
});

window.addEventListener("offline", () => {
  console.log("📴 App is offline");
  // Could show offline indicator here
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
