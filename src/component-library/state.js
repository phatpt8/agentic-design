/* Shared library interaction contract, used by the browser and formal replay. */
(function (root) {
  function pickerState(category, choice, options) {
    const available = options.filter(option => option.value && option.category === category);
    const selected = available.some(option => option.value === choice) ? choice : '';
    return {choice:selected, available:available.length, canSubmit:Boolean(selected),
      noComponents:Boolean(category) && available.length === 0};
  }
  function beginCopy(current, target) {
    return {revision:current.revision + 1, target};
  }
  function isCurrentCopy(current, attempt) {
    return current.revision === attempt.revision && current.target === attempt.target;
  }
  root.AgenticLibraryState = Object.freeze({pickerState, beginCopy, isCurrentCopy});
})(globalThis);
