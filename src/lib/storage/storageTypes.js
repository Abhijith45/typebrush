/**
 * JSDoc Type Definitions for TypeBrush Storage Service
 */

/**
 * @typedef {Object} TypingResult
 * @property {string} id - Unique UUID or timestamp key
 * @property {number} timestamp - Epoch timestamp in milliseconds
 * @property {string} testType - Test category (e.g. "1-minute", "number")
 * @property {number} wpm - Words per minute
 * @property {number} accuracy - Precision percentage (0 to 100)
 * @property {number} duration - Test duration in seconds
 * @property {number} errors - Mistakes count
 * @property {number} correctChars - Total correctly entered characters
 * @property {number} totalChars - Total entered characters (correct + errors)
 * @property {Object.<string, KeyStats>} keyStats - Character-level typing details
 * @property {Object.<string, number>} mistakePairs - Character combination error frequencies
 */

/**
 * @typedef {Object} KeyStats
 * @property {number} attempts - Total keystrokes
 * @property {number} errors - Mistakes made on this character
 * @property {number} correct - Correct keystrokes
 */

/**
 * @typedef {Object} GymSession
 * @property {string} id - Unique UUID key
 * @property {number} timestamp - Epoch timestamp in milliseconds
 * @property {string} trainingType - Program type (e.g. "finger-placement", "weak-key-recovery")
 * @property {string} target - Practice key target focus (optional)
 * @property {string} difficulty - Difficulty tier ("easy" | "medium" | "hard")
 * @property {number} duration - Session length in seconds
 * @property {number} wpm - Words per minute
 * @property {number} accuracy - Precision percentage (0 to 100)
 * @property {number} errors - Mistakes count
 */

/**
 * @typedef {Object} Goals
 * @property {number} targetWpm - Target speed goal
 * @property {number} targetAccuracy - Target accuracy precision percentage
 */

/**
 * @typedef {Object} ExamAttempt
 * @property {string} id - Unique attempt key
 * @property {number} timestamp - Epoch timestamp in milliseconds
 * @property {string} examPreset - Preset ID (e.g. "ssc-chsl-ldc", "ssc-cgl-dest", "rrb-ntpc")
 * @property {string} language - "en" | "hi"
 * @property {string} layout - e.g. "qwerty" | "remington-gail" | "inscript" | "kruti-dev"
 * @property {string} category - "UR" | "OBC_EWS" | "SC_ST"
 * @property {number} durationSec - Test duration in seconds
 * @property {number} keyDepressions - Total key depressions typed
 * @property {number} grossWPM - Gross WPM
 * @property {number} netWPM - Net WPM
 * @property {number} fullMistakes - Count of full mistakes (1.0 each)
 * @property {number} halfMistakes - Count of half mistakes (0.5 each)
 * @property {number} errorPercent - Error percentage (master passage denominator)
 * @property {number} backspaceCount - Total backspaces pressed
 * @property {boolean} backspaceLocked - Whether backspace lock was enabled
 * @property {boolean} passed - Verdict against speed & category cutoffs
 */

/**
 * @typedef {Object} BigramStat
 * @property {string} pair - Key pair (e.g. "th", "in")
 * @property {number} attempts - Total occurrences typed
 * @property {number} errors - Total errors on this pair
 * @property {number} totalLatencyMs - Cumulative inter-key latency in ms
 * @property {number} avgLatencyMs - Average inter-key latency in ms
 * @property {number} updatedAt - Epoch timestamp in milliseconds
 */

/**
 * @typedef {Object} StorageHealthStatus
 * @property {boolean} indexedDbAvailable - IndexedDB availability
 * @property {boolean} fallbackActive - LocalStorage fallback active state
 * @property {boolean} storageAvailable - Window local storage accessibility
 */
const storageTypes = {};
export default storageTypes;
