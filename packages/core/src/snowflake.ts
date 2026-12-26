import { SnowflakeError } from './snowflake-error.js';

const DISCORD_EPOCH = 1420070400000;
const SNOWFLAKE_MIN_VALUE = 4194304;

/**
 * Pasting a copied ID can bring the surrounding chat along, which may be private. Only the first line is the input, the
 * rest has to be dropped before it reaches a log, an error message or another service.
 */
export const firstLine = (input: string): string => input.trim().split('\n')[0].trim();

const validateSnowflake = (snowflake: string): bigint | null => {
  if (snowflake.length > 0) {
    try {
      const snowflakeNumber = BigInt(snowflake);
      if (snowflakeNumber >= SNOWFLAKE_MIN_VALUE) {
        return snowflakeNumber;
      }
    } catch (e) {
      // The message quotes the input, which may span several lines, so only the type is checked
      if (!(e instanceof SyntaxError)) {
        throw e;
      }
    }
  }

  return null;
};

/**
 * Converts a snowflake to a unix timestamp
 * @param snowflake The snowflake to convert
 * @returns UNIX timestamp in seconds
 * @throws {Error} If the snowflake is invalid
 */
export default function snowflakeToUnix(input: string): number {
  const snowflake = firstLine(input);
  const snowflakeNumber = validateSnowflake(snowflake);
  if (snowflakeNumber === null) {
    throw new SnowflakeError(snowflake);
  }

  return Math.floor(((Number(snowflakeNumber >> 22n)) + DISCORD_EPOCH) / 1000);
}
