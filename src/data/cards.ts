import level0 from '../../cards/level-0.json'
import level1 from '../../cards/level-1.json'
import level2 from '../../cards/level-2.json'
import level3 from '../../cards/level-3.json'
import { parseCards, type Card } from '../domain/card'

/** Loads the bundled card files. Throws when a file does not match the card schema. */
export const loadCards = (): Card[] => parseCards([...level0, ...level1, ...level2, ...level3])
