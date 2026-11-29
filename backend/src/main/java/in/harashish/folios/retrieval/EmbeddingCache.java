package in.harashish.folios.retrieval;

import java.nio.ByteBuffer;
import java.time.Duration;
import java.util.Base64;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import in.harashish.folios.content.MarkdownChunker;
import in.harashish.folios.logging.Steps;

/**
 * Embeds question text, caching vectors in Redis for 30 days.
 * Repeated questions (the suggestion chips, common asks) skip the Gemini call.
 * The model name is part of the key, so switching models starts a fresh cache.
 */
@Component
public class EmbeddingCache {

	private static final Logger log = LoggerFactory.getLogger(EmbeddingCache.class);
	private static final Duration TTL = Duration.ofDays(30);

	private final EmbeddingModel embeddingModel;
	private final StringRedisTemplate redis;
	private final String model;

	public EmbeddingCache(EmbeddingModel embeddingModel, StringRedisTemplate redis,
			@Value("${spring.ai.google.genai.embedding.text.model:unknown}") String model) {
		this.embeddingModel = embeddingModel;
		this.redis = redis;
		this.model = model;
	}

	public float[] embed(String text) {
		String key = "folios:emb:" + MarkdownChunker.sha256(model + "|" + normalize(text));
		String shortKey = key.substring(0, 23); // "folios:emb:" + 12 hash chars, enough to tell entries apart

		String cached = null;
		try {
			cached = Steps.run(log, "Redis GET " + shortKey + " (embedding cache)",
					() -> redis.opsForValue().get(key), v -> v == null ? "miss" : "hit");
		}
		catch (DataAccessException e) {
			log.warn("Embedding cache unavailable, embedding directly: {}", e.getMessage());
		}
		if (cached != null) {
			return decode(cached);
		}

		float[] vector = Steps.run(log, "Gemini embed (" + model + ", " + text.length() + " chars)",
				() -> embeddingModel.embed(text), v -> v.length + " dims");

		try {
			Steps.run(log, "Redis SET " + shortKey + " (cache for " + TTL.toDays() + " days)",
					() -> redis.opsForValue().set(key, encode(vector), TTL));
		}
		catch (DataAccessException e) {
			log.warn("Embedding cache write failed: {}", e.getMessage());
		}
		return vector;
	}

	static String normalize(String text) {
		return text.strip().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
	}

	static String encode(float[] vector) {
		ByteBuffer buf = ByteBuffer.allocate(vector.length * Float.BYTES);
		for (float f : vector) {
			buf.putFloat(f);
		}
		return Base64.getEncoder().encodeToString(buf.array());
	}

	static float[] decode(String value) {
		ByteBuffer buf = ByteBuffer.wrap(Base64.getDecoder().decode(value));
		float[] vector = new float[buf.remaining() / Float.BYTES];
		for (int i = 0; i < vector.length; i++) {
			vector[i] = buf.getFloat();
		}
		return vector;
	}

}
