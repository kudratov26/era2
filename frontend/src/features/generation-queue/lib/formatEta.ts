/**
 * Format duration in seconds to human-readable string
 * @param seconds - Duration in seconds
 * @returns Formatted string (e.g., "2 мин 30 сек" or "45 сек")
 */
export function formatDuration(seconds: number): string {
  if (seconds >= 60) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 
      ? `${minutes} мин ${remainingSeconds} сек`
      : `${minutes} мин`;
  }
  return `~${seconds} сек`;
}

/**
 * Format credits count
 * @param credits - Number of credits
 * @returns Formatted string (e.g., "80 cr")
 */
export function formatCredits(credits: number): string {
  return `${credits} cr`;
}

/**
 * Format ETA based on progress and total duration
 * @param progress - Current progress percentage (0-100)
 * @param totalDurationMs - Total duration in milliseconds
 * @returns Formatted ETA string
 */
export function formatEta(progress: number, totalDurationMs: number): string {
  const remainingMs = totalDurationMs * (1 - progress / 100);
  const remainingSeconds = Math.round(remainingMs / 1000);
  return formatDuration(remainingSeconds);
}

/**
 * Format time elapsed between two dates
 * @param startedAt - Start date
 * @param completedAt - End date
 * @returns Formatted elapsed time string
 */
export function formatElapsedTime(startedAt: Date, completedAt: Date): string {
  const elapsedMs = completedAt.getTime() - startedAt.getTime();
  const elapsedSeconds = Math.round(elapsedMs / 1000);
  return formatDuration(elapsedSeconds);
}
