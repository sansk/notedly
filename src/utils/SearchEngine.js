/**
 * Search Engine for Notedly Application
 * Provides advanced search and filtering capabilities for notes
 */

import DateUtils from "./DateUtils.js";

export class SearchEngine {
  constructor() {
    this.stopWords = new Set([
      "a",
      "an",
      "and",
      "are",
      "as",
      "at",
      "be",
      "by",
      "for",
      "from",
      "has",
      "he",
      "in",
      "is",
      "it",
      "its",
      "of",
      "on",
      "that",
      "the",
      "to",
      "was",
      "will",
      "with",
      "the",
      "this",
      "but",
      "they",
      "have",
      "had",
      "what",
      "said",
      "each",
      "which",
      "she",
      "do",
      "how",
      "their",
      "if",
      "up",
      "out",
      "many",
      "then",
      "them",
      "these",
      "so",
      "some",
      "her",
      "would",
      "make",
      "like",
      "into",
      "him",
      "time",
      "two",
      "more",
      "go",
      "no",
      "way",
      "could",
      "my",
      "than",
      "first",
      "been",
      "call",
      "who",
      "oil",
      "sit",
      "now",
      "find",
      "down",
      "day",
      "did",
      "get",
      "come",
      "made",
      "may",
      "part",
    ]);
  }

  /**
   * Search notes with advanced query parsing
   * @param {Array<Note>} notes - Array of notes to search
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Array<Note>} Filtered and ranked notes
   */
  search(notes, query, options = {}) {
    if (!query || typeof query !== "string") {
      return notes;
    }

    const searchOptions = {
      fuzzy: options.fuzzy || false,
      caseSensitive: options.caseSensitive || false,
      wholeWords: options.wholeWords || false,
      includeArchived: options.includeArchived || false,
      maxResults: options.maxResults || 100,
      minScore: options.minScore || 0.1,
      ...options,
    };

    // Parse the query
    const parsedQuery = this.parseQuery(query);

    // Filter notes based on basic criteria
    let filteredNotes = notes.filter((note) => {
      if (!searchOptions.includeArchived && note.isArchived) {
        return false;
      }
      return true;
    });

    // Score and rank notes
    const scoredNotes = filteredNotes.map((note) => ({
      note,
      score: this.scoreNote(note, parsedQuery, searchOptions),
    }));

    // Filter by minimum score and sort by score
    const rankedNotes = scoredNotes
      .filter((item) => item.score >= searchOptions.minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, searchOptions.maxResults)
      .map((item) => item.note);

    return rankedNotes;
  }

  /**
   * Parse search query into components
   * @param {string} query - Raw search query
   * @returns {Object} Parsed query object
   */
  parseQuery(query) {
    const parsed = {
      terms: [],
      phrases: [],
      tags: [],
      categories: [],
      dateFilters: [],
      excludeTerms: [],
      operators: [],
    };

    // Extract quoted phrases
    const phraseRegex = /"([^"]+)"/g;
    let match;
    while ((match = phraseRegex.exec(query)) !== null) {
      parsed.phrases.push(match[1].toLowerCase());
      query = query.replace(match[0], "");
    }

    // Extract tags (words starting with #)
    const tagRegex = /#(\w+)/g;
    while ((match = tagRegex.exec(query)) !== null) {
      parsed.tags.push(match[1].toLowerCase());
      query = query.replace(match[0], "");
    }

    // Extract categories (category:value)
    const categoryRegex = /category:(\w+)/gi;
    while ((match = categoryRegex.exec(query)) !== null) {
      parsed.categories.push(match[1].toLowerCase());
      query = query.replace(match[0], "");
    }

    // Extract date filters (created:, updated:, before:, after:)
    const dateRegex = /(created|updated|before|after):([^\s]+)/gi;
    while ((match = dateRegex.exec(query)) !== null) {
      parsed.dateFilters.push({
        type: match[1].toLowerCase(),
        value: match[2],
      });
      query = query.replace(match[0], "");
    }

    // Extract exclude terms (words starting with -)
    const excludeRegex = /-(\w+)/g;
    while ((match = excludeRegex.exec(query)) !== null) {
      parsed.excludeTerms.push(match[1].toLowerCase());
      query = query.replace(match[0], "");
    }

    // Extract remaining terms
    const terms = query
      .split(/\s+/)
      .map((term) => term.trim().toLowerCase())
      .filter((term) => term.length > 0 && !this.stopWords.has(term));

    parsed.terms = terms;

    return parsed;
  }

  /**
   * Score a note against parsed query
   * @param {Note} note - Note to score
   * @param {Object} parsedQuery - Parsed query object
   * @param {Object} options - Search options
   * @returns {number} Score between 0 and 1
   */
  scoreNote(note, parsedQuery, options) {
    let totalScore = 0;
    let maxPossibleScore = 0;

    // Title matching (highest weight)
    const titleScore = this.scoreText(note.title, parsedQuery, options) * 3;
    totalScore += titleScore;
    maxPossibleScore += 3;

    // Content matching (medium weight)
    const contentScore = this.scoreText(note.content, parsedQuery, options) * 2;
    totalScore += contentScore;
    maxPossibleScore += 2;

    // Tags matching (high weight)
    const tagsText = note.tags.join(" ");
    const tagsScore = this.scoreText(tagsText, parsedQuery, options) * 2.5;
    totalScore += tagsScore;
    maxPossibleScore += 2.5;

    // Category matching
    const categoryScore = this.scoreCategoryMatch(note, parsedQuery) * 1.5;
    totalScore += categoryScore;
    maxPossibleScore += 1.5;

    // Date filters
    const dateScore = this.scoreDateFilters(note, parsedQuery);
    if (dateScore === 0 && parsedQuery.dateFilters.length > 0) {
      return 0; // Hard filter - if date doesn't match, score is 0
    }

    // Tag filters
    const tagFilterScore = this.scoreTagFilters(note, parsedQuery);
    if (tagFilterScore === 0 && parsedQuery.tags.length > 0) {
      return 0; // Hard filter - if required tags don't match, score is 0
    }

    // Exclude terms (if any exclude term is found, score is 0)
    if (this.hasExcludeTerms(note, parsedQuery)) {
      return 0;
    }

    // Favorite boost
    if (note.isFavorite) {
      totalScore *= 1.1;
    }

    // Recent update boost
    const daysSinceUpdate =
      (Date.now() - new Date(note.updatedAt)) / (1000 * 60 * 60 * 24);
    if (daysSinceUpdate < 7) {
      totalScore *= 1.05;
    }

    return maxPossibleScore > 0
      ? Math.min(totalScore / maxPossibleScore, 1)
      : 0;
  }

  /**
   * Score text content against parsed query
   * @param {string} text - Text to score
   * @param {Object} parsedQuery - Parsed query object
   * @param {Object} options - Search options
   * @returns {number} Score between 0 and 1
   */
  scoreText(text, parsedQuery, options) {
    if (!text) return 0;

    const normalizedText = options.caseSensitive ? text : text.toLowerCase();
    let score = 0;
    let maxScore = 0;

    // Score individual terms
    parsedQuery.terms.forEach((term) => {
      const termScore = this.scoreTermInText(normalizedText, term, options);
      score += termScore;
      maxScore += 1;
    });

    // Score phrases (higher weight)
    parsedQuery.phrases.forEach((phrase) => {
      const phraseScore = this.scorePhraseInText(
        normalizedText,
        phrase,
        options
      );
      score += phraseScore * 2;
      maxScore += 2;
    });

    return maxScore > 0 ? score / maxScore : 0;
  }

  /**
   * Score a single term in text
   * @param {string} text - Text to search in
   * @param {string} term - Term to search for
   * @param {Object} options - Search options
   * @returns {number} Score between 0 and 1
   */
  scoreTermInText(text, term, options) {
    if (options.fuzzy) {
      return this.fuzzyMatch(text, term);
    }

    if (options.wholeWords) {
      const regex = new RegExp(`\\b${this.escapeRegex(term)}\\b`, "gi");
      const matches = text.match(regex);
      return matches ? Math.min(matches.length * 0.3, 1) : 0;
    }

    // Simple substring matching with position bonus
    const index = text.indexOf(term);
    if (index === -1) return 0;

    let score = 0.5; // Base score for finding the term

    // Bonus for position (earlier = better)
    const positionBonus = Math.max(
      0,
      ((text.length - index) / text.length) * 0.3
    );
    score += positionBonus;

    // Bonus for multiple occurrences
    const occurrences = (
      text.match(new RegExp(this.escapeRegex(term), "gi")) || []
    ).length;
    const occurrenceBonus = Math.min(occurrences * 0.1, 0.2);
    score += occurrenceBonus;

    return Math.min(score, 1);
  }

  /**
   * Score a phrase in text
   * @param {string} text - Text to search in
   * @param {string} phrase - Phrase to search for
   * @param {Object} options - Search options
   * @returns {number} Score between 0 and 1
   */
  scorePhraseInText(text, phrase, options) {
    const index = text.indexOf(phrase);
    if (index === -1) return 0;

    // Exact phrase match gets high score
    let score = 0.8;

    // Bonus for position
    const positionBonus = Math.max(
      0,
      ((text.length - index) / text.length) * 0.2
    );
    score += positionBonus;

    return Math.min(score, 1);
  }

  /**
   * Fuzzy matching using Levenshtein distance
   * @param {string} text - Text to search in
   * @param {string} term - Term to match
   * @returns {number} Score between 0 and 1
   */
  fuzzyMatch(text, term) {
    const words = text.split(/\s+/);
    let bestScore = 0;

    words.forEach((word) => {
      const distance = this.levenshteinDistance(word.toLowerCase(), term);
      const maxLength = Math.max(word.length, term.length);
      const similarity = maxLength > 0 ? 1 - distance / maxLength : 0;

      if (similarity > 0.7) {
        // Only consider good matches
        bestScore = Math.max(bestScore, similarity);
      }
    });

    return bestScore;
  }

  /**
   * Calculate Levenshtein distance between two strings
   * @param {string} a - First string
   * @param {string} b - Second string
   * @returns {number} Edit distance
   */
  levenshteinDistance(a, b) {
    const matrix = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }

  /**
   * Score category matching
   * @param {Note} note - Note to score
   * @param {Object} parsedQuery - Parsed query object
   * @returns {number} Score between 0 and 1
   */
  scoreCategoryMatch(note, parsedQuery) {
    if (parsedQuery.categories.length === 0) return 0;

    return parsedQuery.categories.includes(note.category.toLowerCase()) ? 1 : 0;
  }

  /**
   * Score date filters
   * @param {Note} note - Note to score
   * @param {Object} parsedQuery - Parsed query object
   * @returns {number} 1 if matches, 0 if doesn't match
   */
  scoreDateFilters(note, parsedQuery) {
    if (parsedQuery.dateFilters.length === 0) return 1;

    return parsedQuery.dateFilters.every((filter) => {
      const noteDate = new Date(
        filter.type === "created" ? note.createdAt : note.updatedAt
      );

      const filterDate = this.parseFilterDate(filter.value);
      if (!filterDate) return true; // Invalid date filter doesn't exclude

      switch (filter.type) {
        case "created":
        case "updated":
          return (
            DateUtils.isToday(noteDate) ||
            DateUtils.formatDate(noteDate) === DateUtils.formatDate(filterDate)
          );
        case "before":
          return noteDate < filterDate;
        case "after":
          return noteDate > filterDate;
        default:
          return true;
      }
    })
      ? 1
      : 0;
  }

  /**
   * Score tag filters
   * @param {Note} note - Note to score
   * @param {Object} parsedQuery - Parsed query object
   * @returns {number} 1 if matches, 0 if doesn't match
   */
  scoreTagFilters(note, parsedQuery) {
    if (parsedQuery.tags.length === 0) return 1;

    const noteTags = note.tags.map((tag) => tag.toLowerCase());
    return parsedQuery.tags.every((tag) => noteTags.includes(tag)) ? 1 : 0;
  }

  /**
   * Check if note contains exclude terms
   * @param {Note} note - Note to check
   * @param {Object} parsedQuery - Parsed query object
   * @returns {boolean} True if contains exclude terms
   */
  hasExcludeTerms(note, parsedQuery) {
    if (parsedQuery.excludeTerms.length === 0) return false;

    const searchText = `${note.title} ${note.content} ${note.tags.join(
      " "
    )}`.toLowerCase();

    return parsedQuery.excludeTerms.some((term) => searchText.includes(term));
  }

  /**
   * Parse filter date value
   * @param {string} value - Date value to parse
   * @returns {Date|null} Parsed date or null
   */
  parseFilterDate(value) {
    // Handle relative dates
    const now = new Date();

    switch (value.toLowerCase()) {
      case "today":
        return DateUtils.getStartOfDay(now);
      case "yesterday":
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        return DateUtils.getStartOfDay(yesterday);
      case "week":
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        return weekAgo;
      case "month":
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        return monthAgo;
      default:
        // Try to parse as ISO date or other formats
        const parsed = new Date(value);
        return isNaN(parsed.getTime()) ? null : parsed;
    }
  }

  /**
   * Escape regex special characters
   * @param {string} string - String to escape
   * @returns {string} Escaped string
   */
  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /**
   * Get search suggestions based on notes
   * @param {Array<Note>} notes - Array of notes
   * @param {string} query - Current query
   * @param {number} maxSuggestions - Maximum suggestions to return
   * @returns {Array<string>} Array of suggestions
   */
  getSuggestions(notes, query, maxSuggestions = 5) {
    if (!query || query.length < 2) return [];

    const suggestions = new Set();
    const queryLower = query.toLowerCase();

    // Collect suggestions from titles, tags, and categories
    notes.forEach((note) => {
      // Title suggestions
      if (note.title.toLowerCase().includes(queryLower)) {
        suggestions.add(note.title);
      }

      // Tag suggestions
      note.tags.forEach((tag) => {
        if (tag.toLowerCase().includes(queryLower)) {
          suggestions.add(`#${tag}`);
        }
      });

      // Category suggestions
      if (note.category.toLowerCase().includes(queryLower)) {
        suggestions.add(`category:${note.category}`);
      }
    });

    return Array.from(suggestions).slice(0, maxSuggestions);
  }

  /**
   * Highlight search terms in text
   * @param {string} text - Text to highlight
   * @param {string} query - Search query
   * @param {string} className - CSS class for highlights
   * @returns {string} Text with highlighted terms
   */
  highlightMatches(text, query, className = "highlight") {
    if (!query || !text) return text;

    const parsedQuery = this.parseQuery(query);
    let highlightedText = text;

    // Highlight terms and phrases
    [...parsedQuery.terms, ...parsedQuery.phrases].forEach((term) => {
      const regex = new RegExp(`(${this.escapeRegex(term)})`, "gi");
      highlightedText = highlightedText.replace(
        regex,
        `<span class="${className}">$1</span>`
      );
    });

    return highlightedText;
  }
}

// Create singleton instance
const searchEngine = new SearchEngine();

export default searchEngine;
