export type CoinResult = 'cara' | 'cruz';

/**
 * Simulates a coin flip.
 * @param probability Probability of 'cara' (heads)
 * @returns 'cara' (heads) or 'cruz' (tails)
 */
export function flipCoin(probability: number = 0.5): CoinResult {
    return Math.random() < probability ? 'cara' : 'cruz';
}
