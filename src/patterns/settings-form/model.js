/** One JavaScript realization of the language-independent settings contract. */
export function validateSettings(input) {
  const controlCharacters = /[\u0000-\u001f\u007f\u2028\u2029]/;
  const object = input !== null && typeof input === 'object' && !Array.isArray(input);
  const values = {
    displayName: typeof input?.displayName === 'string' ? input.displayName.trim() : '',
    email: typeof input?.email === 'string' ? input.email.trim() : '',
    notifications: input?.notifications === true,
  };
  const errors = {};
  if (!object || Object.keys(input).some(key => !['displayName', 'email', 'notifications'].includes(key))) {
    errors.form = 'Submit only the documented settings fields.';
  }
  if (typeof input?.displayName !== 'string' || !values.displayName) errors.displayName = 'Enter a display name.';
  else if (controlCharacters.test(values.displayName)) errors.displayName = 'Use a single-line display name without control characters.';
  else if (Array.from(values.displayName).length > 80) errors.displayName = 'Use 80 characters or fewer.';
  if (typeof input?.email !== 'string' || !values.email) errors.email = 'Enter an email address.';
  else if (Array.from(values.email).length > 254 || controlCharacters.test(values.email) || !/^[^\s@]+@[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter an email address with one @ and no spaces.';
  }
  if (typeof input?.notifications !== 'boolean') errors.notifications = 'Choose a valid notification preference.';
  return {values, errors};
}

export function sameSettings(a, b) {
  return a?.displayName === b?.displayName && a?.email === b?.email && a?.notifications === b?.notifications;
}
