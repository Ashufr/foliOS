package in.harashish.folios.limits;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;
import in.harashish.folios.content.MarkdownChunker;

/** Per-visitor limits (per minute and per day), keyed by a hash of the visitor's IP. Over the limit = HTTP 429. */
@Component
public class VisitorRateLimiter {

	private static final Logger log = LoggerFactory.getLogger(VisitorRateLimiter.class);

	private final RedisCounters counters;
	private final FoliosProperties.RateLimit props;

	VisitorRateLimiter(RedisCounters counters, FoliosProperties props) {
		this.counters = counters;
		this.props = props.rateLimit();
	}

	public boolean allow(String clientIp) {
		// Hashed so raw IPs never sit in Redis.
		String visitor = MarkdownChunker.sha256(clientIp).substring(0, 16);
		long minute = Instant.now().getEpochSecond() / 60;
		long perMinute = counters.increment("folios:rl:min:" + visitor + ":" + minute, Duration.ofMinutes(2));
		if (perMinute > props.perMinute()) {
			log.debug("  Visitor over per-minute limit ({}/{})", perMinute, props.perMinute());
			return false;
		}
		LocalDate day = LocalDate.now(ZoneOffset.UTC);
		long perDay = counters.increment("folios:rl:day:" + visitor + ":" + day, Duration.ofHours(25));
		if (perDay > props.perDay()) {
			log.debug("  Visitor over daily limit ({}/{})", perDay, props.perDay());
			return false;
		}
		return true;
	}

}
