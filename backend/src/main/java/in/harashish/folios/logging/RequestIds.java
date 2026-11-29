package in.harashish.folios.logging;

import java.util.concurrent.ThreadLocalRandom;

import org.slf4j.MDC;

import in.harashish.folios.content.MarkdownChunker;

/**
 * Short ids that tie together every log line of one chat request ("c-7k2p9q").
 * The id lives in the logging MDC under "rid" and is printed by the pattern in logback-spring.xml.
 * Streaming callbacks run on other threads, so they wrap their work in {@link #with(String, Runnable)}.
 */
public final class RequestIds {

	public static final String KEY = "rid";

	private RequestIds() {
	}

	public static String newChatId() {
		return "c-" + Long.toString(ThreadLocalRandom.current().nextLong(36L * 36 * 36 * 36 * 36 * 36), 36);
	}

	/** Runs {@code work} with {@code rid} in the MDC, restoring whatever was there before. */
	public static void with(String rid, Runnable work) {
		String previous = MDC.get(KEY);
		MDC.put(KEY, rid);
		try {
			work.run();
		}
		finally {
			if (previous == null) {
				MDC.remove(KEY);
			}
			else {
				MDC.put(KEY, previous);
			}
		}
	}

	/** Short hashed form of a value (like a visitor IP) for logs: lets you correlate requests without storing the value. */
	public static String fingerprint(String value) {
		return MarkdownChunker.sha256(value == null ? "" : value).substring(0, 8);
	}

}
