package in.harashish.folios.logging;

import java.net.URI;
import java.util.Arrays;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;

/**
 * Prints one block when the app is ready: which models, databases and limits it is running with.
 * Never prints secrets: no API keys, and the Redis URL is reduced to host:port/db.
 */
@Component
class StartupReport {

	private static final Logger log = LoggerFactory.getLogger(StartupReport.class);

	private final Environment env;
	private final FoliosProperties props;
	private final JdbcTemplate jdbc;

	StartupReport(Environment env, FoliosProperties props, JdbcTemplate jdbc) {
		this.env = env;
		this.props = props;
		this.jdbc = jdbc;
	}

	@EventListener(ApplicationReadyEvent.class)
	void report() {
		String line = "=".repeat(64);
		log.info(line);
		log.info(" Sherdil API ready on port {}  (profiles: {})", env.getProperty("local.server.port", "?"),
				profiles());
		log.info(line);
		log.info(" Chat model      : {} (thinking: {})", env.getProperty("spring.ai.google.genai.chat.model", "?"),
				env.getProperty("spring.ai.google.genai.chat.thinking-level", "model default"));
		log.info(" Embedding model : {} ({} dims)",
				env.getProperty("spring.ai.google.genai.embedding.text.model", "?"),
				env.getProperty("spring.ai.vectorstore.pgvector.dimensions", "?"));
		log.info(" Postgres        : {}", stripCredentials(env.getProperty("spring.datasource.url", "?")));
		log.info(" Vector rows     : {}", vectorRows());
		log.info(" Redis           : {}", redisTarget(env.getProperty("spring.data.redis.url", "?")));
		log.info(" Retrieval       : facts top {} >= {}, jokes top {} >= {}", props.retrieval().factsTopK(),
				props.retrieval().factsThreshold(), props.retrieval().jokesTopK(),
				props.retrieval().jokesThreshold());
		log.info(" Site budget     : {}/min, {}/day ({}), cooldown {}", props.quota().perMinuteLimit(),
				props.quota().dailyLimit(), props.quota().zone(), props.quota().cooldown());
		log.info(" Visitor limit   : {}/min, {}/day", props.rateLimit().perMinute(), props.rateLimit().perDay());
		log.info(" CORS origins    : {}", props.cors().allowedOrigins());
		log.info(line);
	}

	private String profiles() {
		String[] active = env.getActiveProfiles();
		return active.length == 0 ? "default" : String.join(", ", Arrays.asList(active));
	}

	private String vectorRows() {
		try {
			return String.valueOf(jdbc.queryForObject("SELECT count(*) FROM vector_store", Long.class));
		}
		catch (RuntimeException e) {
			return "unavailable (" + e.getClass().getSimpleName() + ")";
		}
	}

	/** jdbc:postgresql://user:pass@host/db → jdbc:postgresql://host/db, and drops any query string. */
	static String stripCredentials(String jdbcUrl) {
		String noQuery = jdbcUrl.split("\\?", 2)[0];
		return noQuery.replaceAll("//[^/@]*@", "//");
	}

	/** redis://:password@host:6379/1 → host:6379/1 */
	static String redisTarget(String url) {
		try {
			URI uri = URI.create(url);
			String db = uri.getPath() == null || uri.getPath().isBlank() ? "/0" : uri.getPath();
			return uri.getScheme() + "://" + uri.getHost() + ":" + uri.getPort() + db;
		}
		catch (RuntimeException e) {
			return "(unparseable URL)";
		}
	}

}
