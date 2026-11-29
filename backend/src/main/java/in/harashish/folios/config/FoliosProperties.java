package in.harashish.folios.config;

import java.time.Duration;
import java.time.ZoneId;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.core.io.Resource;

/** Everything under {@code folios.*} in application.yml. */
@ConfigurationProperties("folios")
public record FoliosProperties(
		Content content,
		Retrieval retrieval,
		Chat chat,
		Quota quota,
		RateLimit rateLimit,
		Cors cors) {

	public record Content(boolean ingestOnStartup, List<Source> sources) {
	}

	/** One markdown file and the kind its chunks are tagged with ("fact" or "joke"). */
	public record Source(Resource location, String kind) {
	}

	public record Retrieval(int factsTopK, double factsThreshold, int jokesTopK, double jokesThreshold) {
	}

	public record Chat(int maxMessageLength, int maxHistoryTurns, int maxTurnLength, Duration timeout) {
	}

	public record Quota(int dailyLimit, int perMinuteLimit, ZoneId zone, Duration cooldown, Resource tiredMessagesFile) {
	}

	public record RateLimit(int perMinute, int perDay) {
	}

	public record Cors(List<String> allowedOrigins) {
	}

}
