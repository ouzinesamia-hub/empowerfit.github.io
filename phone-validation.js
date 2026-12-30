/* EMPOWERFIT — country-aware telephone validation. The pinned library is served locally. */
(function (root) {
  'use strict';
  function normalise(value, country = 'FR') {
    const lib = root.libphonenumber;
    if (!lib) return null;
    const raw = String(value ?? '').trim();
    // Reject extensions, letters, multiple numbers and other extraneous text.
    if (!/^\+?[0-9\s().-]+$/.test(raw)) return null;
    const input = raw.replace(/^00\s*/, '+');
    try {
      const parsed = lib.parsePhoneNumberWithError(input, {
        defaultCountry: lib.isSupportedCountry(country) ? country : 'FR',
        extract: false
      });
      if (parsed.ext || !parsed.isValid() || !/^\+[1-9][0-9]{1,14}$/.test(parsed.number)) return null;
      return {number: parsed.number, country: parsed.country || null};
    } catch {
      return null;
    }
  }

  function countries() {
    const lib = root.libphonenumber;
    if (!lib) return [];
    const names = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['fr'], {type: 'region'}) : null;
    return lib.getCountries().map(code => ({
      code, label: (names ? names.of(code) : code) + ' (+' + lib.getCountryCallingCode(code) + ')'
    })).sort((a, b) => a.code === 'FR' ? -1 : b.code === 'FR' ? 1 : a.label.localeCompare(b.label, 'fr'));
  }

  root.EmpowerfitPhone = {normalise, countries};
})(globalThis);
