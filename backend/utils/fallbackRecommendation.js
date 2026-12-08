/**
 * Fallback Recommendation Engine - Works without AI when quota is exceeded
 * Provides intelligent recommendations using TMDB data and algorithmic analysis
 */

/**
 * Calculate plot similarity using advanced text analysis (no AI required)
 */
function calculateAlgorithmicPlotSimilarity(targetOverview, candidateOverview) {
  if (!targetOverview || !candidateOverview) return 0.2;
  
  // Normalize text for comparison
  const normalize = (text) => text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  const target = normalize(targetOverview);
  const candidate = normalize(candidateOverview);
  
  // Enhanced similarity calculation
  const keywordSimilarity = calculateKeywordSimilarity(target, candidate);
  const themeSimilarity = calculateAdvancedThemeSimilarity(target, candidate);
  const structureSimilarity = calculateStructureSimilarity(target, candidate);
  const characterSimilarity = calculateCharacterSimilarity(target, candidate);
  const plotElementSimilarity = calculatePlotElementSimilarity(target, candidate);
  
  // Weighted combination for better accuracy
  const similarity = (
    keywordSimilarity * 0.25 +
    themeSimilarity * 0.30 +
    structureSimilarity * 0.15 +
    characterSimilarity * 0.20 +
    plotElementSimilarity * 0.10
  );
  
  return Math.min(0.85, Math.max(0.1, similarity)); // Cap at 0.85 for non-AI
}

/**
 * Calculate keyword overlap similarity
 */
function calculateKeywordSimilarity(target, candidate) {
  const targetWords = extractMeaningfulWords(target);
  const candidateWords = extractMeaningfulWords(candidate);
  
  if (targetWords.length === 0 || candidateWords.length === 0) return 0.1;
  
  const targetSet = new Set(targetWords);
  const candidateSet = new Set(candidateWords);
  
  const intersection = new Set([...targetSet].filter(x => candidateSet.has(x)));
  const union = new Set([...targetSet, ...candidateSet]);
  
  return intersection.size / union.size; // Jaccard similarity
}

/**
 * Enhanced thematic similarity using comprehensive theme detection
 */
function calculateAdvancedThemeSimilarity(target, candidate) {
  const themes = {
    // Core themes for movies like Ajooba
    royalty: ['kingdom', 'throne', 'heir', 'royal', 'prince', 'king', 'queen', 'crown', 'palace', 'dynasty'],
    heroism: ['hero', 'legend', 'champion', 'protector', 'savior', 'defender', 'guardian', 'warrior'],
    identity: ['masked', 'secret', 'hidden', 'identity', 'disguise', 'reveal', 'true', 'real'],
    justice: ['revenge', 'justice', 'fight', 'battle', 'defeat', 'overcome', 'triumph', 'victory'],
    evil: ['evil', 'villain', 'corrupt', 'tyranny', 'wicked', 'dark', 'sinister', 'malicious'],
    adventure: ['adventure', 'quest', 'journey', 'expedition', 'explore', 'discover'],
    family: ['father', 'mother', 'son', 'daughter', 'family', 'parent', 'child', 'heir'],
    power: ['power', 'rule', 'control', 'command', 'authority', 'dominion'],
    fantasy: ['magic', 'magical', 'fantasy', 'mythical', 'legendary', 'supernatural'],
    conflict: ['war', 'battle', 'conflict', 'struggle', 'fight', 'combat', 'clash']
  };
  
  const targetThemes = {};
  const candidateThemes = {};
  
  // Count theme occurrences with weighted scoring
  for (const [theme, keywords] of Object.entries(themes)) {
    targetThemes[theme] = 0;
    candidateThemes[theme] = 0;
    
    for (const keyword of keywords) {
      // Count occurrences and weight by importance
      const targetCount = (target.match(new RegExp(keyword, 'g')) || []).length;
      const candidateCount = (candidate.match(new RegExp(keyword, 'g')) || []).length;
      
      targetThemes[theme] += targetCount;
      candidateThemes[theme] += candidateCount;
    }
  }
  
  // Calculate theme similarity
  let similarity = 0;
  let totalWeight = 0;
  
  for (const theme of Object.keys(themes)) {
    const targetScore = targetThemes[theme];
    const candidateScore = candidateThemes[theme];
    
    if (targetScore > 0 || candidateScore > 0) {
      const maxScore = Math.max(targetScore, candidateScore, 1);
      const minScore = Math.min(targetScore, candidateScore);
      const themeMatch = minScore / maxScore;
      
      // Weight important themes more heavily
      const weight = theme === 'royalty' || theme === 'heroism' || theme === 'identity' ? 2 : 1;
      
      similarity += themeMatch * weight;
      totalWeight += weight;
    }
  }
  
  return totalWeight > 0 ? similarity / totalWeight : 0.2;
}

/**
 * Calculate character archetype similarity
 */
function calculateCharacterSimilarity(target, candidate) {
  const characterTypes = {
    hero: ['hero', 'protagonist', 'champion', 'savior', 'defender'],
    villain: ['villain', 'antagonist', 'evil', 'corrupt', 'tyrant'],
    mentor: ['mentor', 'guide', 'teacher', 'wise', 'elder'],
    ally: ['ally', 'friend', 'companion', 'supporter', 'helper'],
    royal: ['king', 'queen', 'prince', 'princess', 'heir', 'royal'],
    warrior: ['warrior', 'fighter', 'soldier', 'knight', 'guardian']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [type, keywords] of Object.entries(characterTypes)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Calculate plot element similarity
 */
function calculatePlotElementSimilarity(target, candidate) {
  const plotElements = {
    origin: ['born', 'birth', 'childhood', 'young', 'raised'],
    betrayal: ['betray', 'overthrow', 'deceive', 'trick', 'backstab'],
    discovery: ['discover', 'learn', 'find', 'reveal', 'uncover'],
    rescue: ['rescue', 'save', 'free', 'liberate', 'escape'],
    transformation: ['become', 'transform', 'change', 'grow', 'evolve'],
    climax: ['final', 'ultimate', 'decisive', 'last', 'end']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [element, keywords] of Object.entries(plotElements)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.2;
}

/**
 * Extract meaningful words from plot text
 */
function extractMeaningfulWords(text) {
  // Enhanced stop words list
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after',
    'above', 'below', 'between', 'among', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
    'he', 'she', 'it', 'they', 'them', 'their', 'his', 'her', 'its', 'our', 'your',
    'who', 'what', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each',
    'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
    'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now'
  ]);
  
  const words = text.split(' ')
    .filter(word => word.length > 2 && !stopWords.has(word))
    .map(word => word.replace(/s$/, '')); // Simple stemming
  
  // Count word frequency and return top meaningful words
  const wordCount = {};
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });
  
  return Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 30)
    .map(([word]) => word);
}

/**
 * Calculate thematic similarity using movie themes and genres
 */
function calculateThemeSimilarity(target, candidate) {
  // Define thematic keywords
  const themes = {
    action: ['fight', 'battle', 'war', 'combat', 'chase', 'explosion', 'weapon', 'soldier', 'hero', 'villain'],
    romance: ['love', 'relationship', 'marriage', 'couple', 'heart', 'romantic', 'wedding', 'kiss', 'passion'],
    thriller: ['mystery', 'suspense', 'danger', 'threat', 'chase', 'escape', 'hunt', 'killer', 'crime', 'detective'],
    drama: ['family', 'life', 'struggle', 'emotion', 'relationship', 'personal', 'human', 'society', 'conflict'],
    comedy: ['funny', 'humor', 'laugh', 'joke', 'comedy', 'amusing', 'hilarious', 'comic', 'wit'],
    scifi: ['future', 'space', 'technology', 'alien', 'robot', 'science', 'experiment', 'time', 'dimension'],
    horror: ['fear', 'terror', 'scary', 'monster', 'ghost', 'evil', 'dark', 'nightmare', 'death', 'blood'],
    fantasy: ['magic', 'wizard', 'dragon', 'kingdom', 'quest', 'adventure', 'mythical', 'legend', 'power'],
    crime: ['police', 'criminal', 'law', 'justice', 'court', 'prison', 'investigation', 'evidence', 'guilty'],
    adventure: ['journey', 'explore', 'discover', 'travel', 'quest', 'expedition', 'treasure', 'map', 'wild']
  };
  
  const targetThemes = {};
  const candidateThemes = {};
  
  // Count theme occurrences
  for (const [theme, keywords] of Object.entries(themes)) {
    targetThemes[theme] = keywords.filter(keyword => target.includes(keyword)).length;
    candidateThemes[theme] = keywords.filter(keyword => candidate.includes(keyword)).length;
  }
  
  // Calculate theme similarity
  let similarity = 0;
  let totalThemes = 0;
  
  for (const theme of Object.keys(themes)) {
    const targetScore = targetThemes[theme];
    const candidateScore = candidateThemes[theme];
    
    if (targetScore > 0 || candidateScore > 0) {
      const themeMatch = Math.min(targetScore, candidateScore) / Math.max(targetScore, candidateScore, 1);
      similarity += themeMatch;
      totalThemes++;
    }
  }
  
  return totalThemes > 0 ? similarity / totalThemes : 0.2;
}

/**
 * Calculate structural similarity (plot complexity, narrative style)
 */
function calculateStructureSimilarity(target, candidate) {
  // Analyze sentence structure and complexity
  const targetSentences = target.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const candidateSentences = candidate.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  const targetAvgLength = targetSentences.reduce((sum, s) => sum + s.length, 0) / targetSentences.length;
  const candidateAvgLength = candidateSentences.reduce((sum, s) => sum + s.length, 0) / candidateSentences.length;
  
  // Similarity based on narrative complexity
  const lengthRatio = Math.min(targetAvgLength, candidateAvgLength) / Math.max(targetAvgLength, candidateAvgLength);
  const sentenceRatio = Math.min(targetSentences.length, candidateSentences.length) / Math.max(targetSentences.length, candidateSentences.length);
  
  return (lengthRatio + sentenceRatio) / 2;
}

/**
 * Calculate length similarity (similar plot complexity)
 */
function calculateLengthSimilarity(target, candidate) {
  const targetLength = target.length;
  const candidateLength = candidate.length;
  
  if (targetLength === 0 || candidateLength === 0) return 0.1;
  
  return Math.min(targetLength, candidateLength) / Math.max(targetLength, candidateLength);
}

/**
 * Generate intelligent recommendation reasons without AI - focusing on plot elements only
 */
function generateAlgorithmicReasons(targetMovie, recommendedMovie) {
  const reasons = [];
  
  // Analyze genres for plot themes
  if (recommendedMovie.genres && recommendedMovie.genres.length > 0) {
    const genreReason = `Similar ${recommendedMovie.genres[0].toLowerCase()} themes`;
    reasons.push(genreReason);
  }
  
  // Analyze plot keywords (no ratings or audience appeal)
  const targetPlot = (targetMovie.overview || '').toLowerCase();
  const recPlot = (recommendedMovie.overview || '').toLowerCase();
  
  const plotKeywords = {
    'family': 'Family-centered narrative',
    'love': 'Romantic storyline elements',
    'war': 'War and conflict themes',
    'mystery': 'Mystery and suspense',
    'adventure': 'Adventure and exploration',
    'crime': 'Crime and justice themes',
    'future': 'Futuristic concepts',
    'past': 'Historical elements',
    'young': 'Coming-of-age story',
    'power': 'Power and corruption themes',
    'friendship': 'Friendship and loyalty themes',
    'revenge': 'Revenge and justice plots',
    'survival': 'Survival and perseverance',
    'betrayal': 'Betrayal and deception',
    'sacrifice': 'Sacrifice and heroism'
  };
  
  for (const [keyword, reason] of Object.entries(plotKeywords)) {
    if (targetPlot.includes(keyword) && recPlot.includes(keyword)) {
      reasons.push(reason);
      if (reasons.length >= 2) break;
    }
  }
  
  // Ensure we have at least 3 reasons - focus on plot elements only
  while (reasons.length < 3) {
    const fallbackReasons = [
      'Similar character archetypes',
      'Comparable story structure',
      'Matching narrative themes',
      'Similar plot progression',
      'Shared story elements'
    ];
    
    const unusedReasons = fallbackReasons.filter(r => !reasons.includes(r));
    if (unusedReasons.length > 0) {
      reasons.push(unusedReasons[0]);
    } else {
      break;
    }
  }
  
  return reasons.slice(0, 3);
}

/**
 * Enhanced TMDB-based movie discovery without AI - focusing purely on plot similarity
 */
function enhanceMovieWithAlgorithmicAnalysis(movie, targetMovie) {
  // Calculate plot similarity only (no ratings, popularity, or other factors)
  const plotSimilarity = calculateAlgorithmicPlotSimilarity(targetMovie.overview, movie.overview);
  
  return {
    ...movie,
    similarity: plotSimilarity, // Pure plot similarity only
    algorithmicReasons: generateAlgorithmicReasons(targetMovie, movie)
  };
}

module.exports = {
  calculateAlgorithmicPlotSimilarity,
  generateAlgorithmicReasons,
  enhanceMovieWithAlgorithmicAnalysis
};