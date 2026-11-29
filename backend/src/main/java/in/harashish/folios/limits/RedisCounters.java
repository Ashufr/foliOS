package in.harashish.folios.limits;

import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import in.harashish.folios.logging.Steps;

/**
 * Fixed-window counters in Redis. Every limit here fails open: if Redis is down,
 * chat keeps working rather than refusing every visitor.
 */
@Component
class RedisCounters {

	private static final Logger log = LoggerFactory.getLogger(RedisCounters.class);

	private final StringRedisTemplate redis;

	RedisCounters(StringRedisTemplate redis) {
		this.redis = redis;
	}

	/** Increments {@code key} and returns the new count, or 0 if Redis is unavailable. */
	long increment(String key, Duration ttl) {
		try {
			return Steps.run(log, "Redis INCR " + key, () -> {
				Long n = redis.opsForValue().increment(key);
				if (n != null && n == 1) {
					redis.expire(key, ttl);
				}
				return n == null ? 0L : n;
			}, n -> "count " + n);
		}
		catch (DataAccessException e) {
			log.warn("Redis unavailable, limit check skipped: {}", e.getMessage());
			return 0;
		}
	}

	boolean exists(String key) {
		try {
			return Steps.run(log, "Redis EXISTS " + key, () -> Boolean.TRUE.equals(redis.hasKey(key)),
					found -> found ? "yes" : "no");
		}
		catch (DataAccessException e) {
			log.warn("Redis unavailable, flag check skipped: {}", e.getMessage());
			return false;
		}
	}

	void flag(String key, Duration ttl) {
		try {
			Steps.run(log, "Redis SET " + key + " (expires in " + ttl + ")",
					() -> redis.opsForValue().set(key, "1", ttl));
		}
		catch (DataAccessException e) {
			log.warn("Redis unavailable, flag not set: {}", e.getMessage());
		}
	}

}
