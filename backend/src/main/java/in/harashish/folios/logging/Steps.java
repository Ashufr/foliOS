package in.harashish.folios.logging;

import java.util.function.Function;
import java.util.function.Supplier;

import org.slf4j.Logger;

/**
 * Logs the start and end of one unit of work (a DB query, a Redis call, a Gemini call) with its duration:
 *
 * <pre>
 * [START] DB query: search facts (top 5)
 * [DONE ] DB query: search facts (top 5) -> 5 rows (12 ms)
 * [FAIL ] DB query: search facts (top 5) failed after 3001 ms: CannotGetJdbcConnectionException: ...
 * </pre>
 *
 * Lines go to the caller's logger at INFO, so they share its name and the chat request id.
 * Turn them down per area with e.g. LOGGING_LEVEL_IN_HARASHISH_FOLIOS_LIMITS=WARN.
 */
public final class Steps {

	private Steps() {
	}

	/** Runs {@code work}, logging start, end and duration, plus a short description of the result. */
	public static <T> T run(Logger log, String step, Supplier<T> work, Function<? super T, String> describe) {
		log.info("[START] {}", step);
		long started = System.nanoTime();
		try {
			T result = work.get();
			String detail = describe == null ? null : describe.apply(result);
			if (detail == null || detail.isEmpty()) {
				log.info("[DONE ] {} ({} ms)", step, millisSince(started));
			}
			else {
				log.info("[DONE ] {} -> {} ({} ms)", step, detail, millisSince(started));
			}
			return result;
		}
		catch (RuntimeException e) {
			log.warn("[FAIL ] {} failed after {} ms: {}", step, millisSince(started), e.toString());
			throw e;
		}
	}

	public static <T> T run(Logger log, String step, Supplier<T> work) {
		return run(log, step, work, null);
	}

	public static void run(Logger log, String step, Runnable work) {
		run(log, step, () -> {
			work.run();
			return null;
		}, null);
	}

	public static long millisSince(long startNanos) {
		return (System.nanoTime() - startNanos) / 1_000_000;
	}

}
