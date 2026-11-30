import { yesNoOptions } from '../../constants/yes-no-options/index.js'

/**
 * The display text of a stored yes/no answer.
 * @param {boolean | null} [answer]
 * @returns {string | undefined} Yes or No, or undefined when the answer was not given
 */
export const yesNo = (answer) => {
  if (answer == null) {
    return undefined
  }
  const value = answer ? 'yes' : 'no'
  return yesNoOptions.find((option) => option.value === value).text
}
