// Business contact formatting only; does not change verified-account contact checks.
export function normalizeAccommodationPhone(input: string, country: string): string | null {
  let value = input.trim().replace(/[\s().-]/g, '');
  if (value.startsWith('00')) value = '+' + value.slice(2);
  if (!value.startsWith('+')) {
    if (country === 'AO' && /^\d{9}$/.test(value)) value = '+244' + value;
    else if (country === 'PT' && /^\d{9}$/.test(value)) value = '+351' + value;
    else if (country === 'GB' && /^0\d{10}$/.test(value)) value = '+44' + value.slice(1);
    else if (country === 'GB' && /^\d{10}$/.test(value)) value = '+44' + value;
    else if ((country === 'AO' && /^244\d{9}$/.test(value)) ||
      (country === 'PT' && /^351\d{9}$/.test(value)) ||
      (country === 'GB' && /^44\d{10}$/.test(value))) value = '+' + value;
    else return null;
  }
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}
