package in.harashish.folios.limits;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;

/**
 * The whole site's Gemini budget: a per-minute and a per-day cap, plus a cooldown after Gemini itself says 429.
 * Past any of them Sherdil sends a tired message instead of calling the model.
 */
@Component
public class SiteBudget {

	private static final Logger log = LoggerFactory.getLogger(SiteBudget.class);
	private static final String COOLDOWN_KEY = "folios:quota:cooldown";

	private final RedisCounters counters;
	private final FoliosProperties.Quota props;

	SiteBudget(RedisCounters counters, FoliosProperties props) {
		this.counters = counters;
		this.props = props.quota();
	}

	/** Reserves one model call. False means: don't call Gemini, send a tired message. */
	public boolean tryAcquire() {
		if (counters.exists(COOLDOWN_KEY)) {
			log.info("  Budget: Gemini cooldown active, skipping the model");
			return false;
		}
		long minute = Instant.now().getEpochSecond() / 60;
		long perMinute = counters.increment("folios:quota:min:" + minute, Duration.ofMinutes(2));
		if (perMinute > props.perMinuteLimit()) {
			log.info("  Budget: site per-minute limit reached ({}/{})", perMinute, props.perMinuteLimit());
			return false;
		}
		LocalDate day = LocalDate.now(props.zone());
		long perDay = counters.increment("folios:quota:day:" + day, Duration.ofHours(26));
		if (perDay > props.dailyLimit()) {
			log.info("  Budget: site daily limit reached ({}/{})", perDay, props.dailyLimit());
			return false;
		}
		if (perDay == props.dailyLimit() * 8L / 10) {
			log.warn("Site has used 80% of today's Gemini budget ({}/{})", perDay, props.dailyLimit());
		}
		log.debug("  Budget: {} this minute, {} today", perMinute, perDay);
		return true;
	}

	/** Gemini answered 429: stop calling it for a while. */
	public void markExhausted() {
		log.warn("Gemini quota hit, pausing model calls for {}", props.cooldown());
		counters.flag(COOLDOWN_KEY, props.cooldown());
	}

}
