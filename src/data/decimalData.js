// Decimal "place value blocks" — analogous to the whole-number PLACE-VALUE
// BLOCKS and money DENOMINATIONS used in the sibling Intellia modules. Values
// are handled as integers scaled by 1000 internally wherever precision
// matters, to avoid binary floating-point rounding errors (e.g. 0.1 + 0.2).
export const DECIMAL_BLOCKS = {
  thousandths: { id: 'thousandths', name: 'Thousandths', emoji: '🔹', color: '#4A90D9', value: 0.001, geometryType: 'unit', subUnits: 1, fraction: '1/1000' },
  hundredths: { id: 'hundredths', name: 'Hundredths', emoji: '🟩', color: '#FF8A50', value: 0.01, geometryType: 'rod', subUnits: 10, fraction: '1/100' },
  tenths: { id: 'tenths', name: 'Tenths', emoji: '🟨', color: '#A78BFA', value: 0.1, geometryType: 'flat', subUnits: 100, fraction: '1/10' },
  ones: { id: 'ones', name: 'Ones', emoji: '🟪', color: '#34D399', value: 1, geometryType: 'cube', subUnits: 1000, fraction: '1/1' },
};

export const DECIMAL_BLOCK_KEYS = ['thousandths', 'hundredths', 'tenths', 'ones'];

// Place-value columns, biggest to smallest, left to right on the chart
export const DECIMAL_PLACE_ORDER = ['ones', 'tenths', 'hundredths', 'thousandths'];

export const DECIMAL_PLACE_LABELS = {
  ones: 'Ones',
  tenths: 'Tenths',
  hundredths: 'Hundredths',
  thousandths: 'Thousandths',
};

export const DECIMAL_PLACE_SHORT = {
  ones: '1s',
  tenths: '1/10',
  hundredths: '1/100',
  thousandths: '1/1000',
};

export const DECIMAL_PLACE_COLORS = {
  ones: '#34D399',
  tenths: '#A78BFA',
  hundredths: '#FF8A50',
  thousandths: '#4A90D9',
};

// Split a decimal (0.000 - 9.999) into its place-value digits.
// Works on the value scaled to thousandths (an integer) to avoid float errors.
export function digitsOfDecimal(value) {
  const milli = Math.max(0, Math.min(9999, Math.round(value * 1000)));
  return {
    ones: Math.floor(milli / 1000) % 10,
    tenths: Math.floor(milli / 100) % 10,
    hundredths: Math.floor(milli / 10) % 10,
    thousandths: milli % 10,
  };
}

// Format a decimal to exactly 3 decimal places, e.g. 4.2 -> "4.200"
export function formatDecimal(value) {
  const milli = Math.max(0, Math.min(9999, Math.round(value * 1000)));
  return (milli / 1000).toFixed(3);
}

// Format trimmed to only the digits actually needed (no trailing zeros beyond
// what's meaningful), e.g. 4.200 -> "4.2", 4.050 -> "4.05", 4.235 -> "4.235"
export function formatDecimalTrimmed(value) {
  const milli = Math.max(0, Math.min(9999, Math.round(value * 1000)));
  let str = (milli / 1000).toFixed(3);
  str = str.replace(/0+$/, '').replace(/\.$/, '.0');
  if (!str.includes('.')) str += '.0';
  return str;
}

const ONES_WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine'];
const TEENS_WORDS = ['ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS_WORDS = ['', '', 'twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

function twoDigitWords(n) {
  if (n === 0) return 'zero';
  if (n < 10) return ONES_WORDS[n];
  if (n < 20) return TEENS_WORDS[n - 10];
  const tens = TENS_WORDS[Math.floor(n / 10)];
  const ones = n % 10;
  return ones > 0 ? `${tens}-${ONES_WORDS[ones]}` : tens;
}

function threeDigitWords(n) {
  let str = '';
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0) str += `${ONES_WORDS[h]} hundred`;
  if (rem > 0) {
    if (str) str += ' ';
    str += twoDigitWords(rem);
  }
  if (str === '') str = 'zero';
  return str;
}

export function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// "Point" style reading: 4.235 -> "four point two three five"
// (zeros are read individually, e.g. 4.056 -> "four point zero five six")
export function decimalToWordsPoint(value) {
  const d = digitsOfDecimal(value);
  const onesWord = ONES_WORDS[d.ones];
  const digitsAfterPoint = [d.tenths, d.hundredths, d.thousandths];
  // trim trailing zeros but always keep at least one digit after the point if any exist
  while (digitsAfterPoint.length > 1 && digitsAfterPoint[digitsAfterPoint.length - 1] === 0) {
    digitsAfterPoint.pop();
  }
  if (digitsAfterPoint.length === 1 && digitsAfterPoint[0] === 0) {
    return `${onesWord} point zero`;
  }
  return `${onesWord} point ${digitsAfterPoint.map(n => ONES_WORDS[n]).join(' ')}`;
}

// "Fraction name" style reading: 4.235 -> "four and two hundred thirty-five thousandths"
// Uses the smallest non-zero place to decide the denominator.
export function decimalToWordsFraction(value) {
  const d = digitsOfDecimal(value);
  const onesWord = threeDigitWords(d.ones);

  if (d.thousandths === 0 && d.hundredths === 0 && d.tenths === 0) {
    return `${onesWord} whole${d.ones === 1 ? '' : 's'}`;
  }

  if (d.thousandths > 0) {
    const numerator = d.tenths * 100 + d.hundredths * 10 + d.thousandths;
    return `${onesWord} and ${threeDigitWords(numerator)} thousandth${numerator === 1 ? '' : 's'}`;
  }
  if (d.hundredths > 0) {
    const numerator = d.tenths * 10 + d.hundredths;
    return `${onesWord} and ${threeDigitWords(numerator)} hundredth${numerator === 1 ? '' : 's'}`;
  }
  const numerator = d.tenths;
  return `${onesWord} and ${threeDigitWords(numerator)} tenth${numerator === 1 ? '' : 's'}`;
}

// Expanded form: 4.235 -> "4 + 0.2 + 0.03 + 0.005"
export function decimalToExpanded(value) {
  const d = digitsOfDecimal(value);
  const parts = [];
  if (d.ones > 0) parts.push(`${d.ones}`);
  if (d.tenths > 0) parts.push(`0.${d.tenths}`);
  if (d.hundredths > 0) parts.push(`0.0${d.hundredths}`);
  if (d.thousandths > 0) parts.push(`0.00${d.thousandths}`);
  if (parts.length === 0) return '0';
  return parts.join(' + ');
}

export function compareDecimals(a, b) {
  const milliA = Math.round(a * 1000);
  const milliB = Math.round(b * 1000);
  if (milliA > milliB) return '>';
  if (milliA < milliB) return '<';
  return '=';
}

// Sample "practice decimals" used across the Simulate stations
export const SAMPLE_DECIMALS = [
  { id: 'd1', value: 3.4, label: '3.400' },
  { id: 'd2', value: 4.235, label: '4.235' },
  { id: 'd3', value: 6.09, label: '6.090' },
  { id: 'd4', value: 8.706, label: '8.706' },
];
