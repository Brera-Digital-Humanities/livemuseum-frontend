const ecceptions: Record<string, string> = {}

/**
 * Pluralizes an Italian word based on a count, with an option to include the number.
 *
 * @param {string} word - The word to pluralize.
 * @param {number} count - The amount determining singular vs plural.
 * @param {object} [options] - Optional settings.
 * @param {boolean} [options.inclusive] - If true, prepends the number to the output string.
 * @returns {string} The formatted string.
 */
export default function (word: string, count: number, options = { inclusive: false }): string {
  const trimmed = word.trim()
  if (!trimmed)
    return word

  const shouldPluralize = Math.abs(count) !== 1
  let result = trimmed

  if (shouldPluralize) {
    const isUppercase = trimmed === trimmed.toUpperCase()
    const isTitlecase = trimmed[0] === trimmed[0]?.toUpperCase() && trimmed === trimmed[0] + trimmed.slice(1).toLowerCase()

    const p = trimmed.toLowerCase()

    let pluralForm = p

    if (ecceptions[p])
      pluralForm = ecceptions[p]

    if (p.endsWith('o'))
      pluralForm = `${p.slice(0, -1)}i` // o -> i
    else if (p.endsWith('ca'))
      pluralForm = `${p.slice(0, -2)}che` // ca -> che
    else if (p.endsWith('a'))
      pluralForm = `${p.slice(0, -1)}e` // a -> e

    if (isUppercase)
      result = pluralForm.toUpperCase()
    if (isTitlecase)
      result = pluralForm[0]?.toUpperCase() + pluralForm.slice(1).toLowerCase()
    else result = pluralForm
  }

  return options.inclusive
    ? `${count} ${result}`
    : result
}
