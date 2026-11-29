package in.harashish.folios;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.Embedding;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.embedding.EmbeddingRequest;
import org.springframework.ai.embedding.EmbeddingResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import in.harashish.folios.content.ContentIngestor;
import reactor.core.publisher.Flux;

/**
 * End-to-end test against real Postgres (pgvector) and Redis in Docker, with fake chat and embedding models.
 * Skipped automatically on machines without Docker; runs in CI.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
		"spring.ai.model.chat=none",
		"spring.ai.model.embedding.text=none",
		"spring.ai.model.image=none",
		"spring.ai.model.audio.speech=none",
		"spring.ai.model.audio.transcription=none",
		"spring.ai.google.genai.api-key=test",
		"spring.ai.google.genai.embedding.api-key=test",
		"folios.retrieval.facts-threshold=-1",
		"folios.rate-limit.per-minute=3" })
@Testcontainers(disabledWithoutDocker = true)
class FoliosApiApplicationTests {

	@Container
	static final GenericContainer<?> postgres = new GenericContainer<>("pgvector/pgvector:pg17")
		.withEnv("POSTGRES_DB", "folios")
		.withEnv("POSTGRES_USER", "folios")
		.withEnv("POSTGRES_PASSWORD", "folios")
		.withExposedPorts(5432)
		.waitingFor(Wait.forLogMessage(".*database system is ready to accept connections.*", 2));

	@Container
	static final GenericContainer<?> redis = new GenericContainer<>("redis:7-alpine").withExposedPorts(6379);

	@DynamicPropertySource
	static void connections(DynamicPropertyRegistry registry) {
		registry.add("spring.datasource.url",
				() -> "jdbc:postgresql://" + postgres.getHost() + ":" + postgres.getMappedPort(5432) + "/folios");
		registry.add("spring.datasource.username", () -> "folios");
		registry.add("spring.datasource.password", () -> "folios");
		registry.add("spring.data.redis.url",
				() -> "redis://" + redis.getHost() + ":" + redis.getMappedPort(6379));
	}

	@Value("${local.server.port}")
	int port;

	@Autowired
	JdbcTemplate jdbc;

	@Autowired
	ContentIngestor ingestor;

	private final HttpClient http = HttpClient.newHttpClient();

	@Test
	void ingestsContentOnceAndSkipsUnchangedSections() {
		int rows = jdbc.queryForObject("SELECT count(*) FROM vector_store", Integer.class);
		assertThat(rows).isGreaterThan(30);

		ContentIngestor.SyncResult again = ingestor.sync();
		assertThat(again.total()).isEqualTo(rows);
		assertThat(again.embedded()).isZero();
		assertThat(again.deleted()).isZero();
	}

	@Test
	void streamsAnAnswerAsServerSentEvents() throws Exception {
		HttpResponse<String> res = post("10.0.0.1", """
				{"message": "Does Ashu play cricket?", "history": [
				  {"role": "assistant", "content": "dropped: history must start with the user"},
				  {"role": "user", "content": "Hi"},
				  {"role": "assistant", "content": "Hello!"}]}
				""");

		assertThat(res.statusCode()).isEqualTo(200);
		assertThat(res.headers().firstValue("Content-Type")).hasValueSatisfying(
				ct -> assertThat(ct).startsWith("text/event-stream"));
		assertThat(res.body()).contains("event:token", "Hello ", "from Sherdil", "event:done");
	}

	@Test
	void rejectsEmptyAndOverlongMessages() throws Exception {
		assertThat(post("10.0.0.2", "{\"message\": \"   \"}").statusCode()).isEqualTo(400);
		assertThat(post("10.0.0.2", "{\"message\": \"" + "a".repeat(501) + "\"}").statusCode()).isEqualTo(400);
	}

	@Test
	void rateLimitsAVisitorPerMinute() throws Exception {
		List<Integer> statuses = new ArrayList<>();
		// Limit is 3/min. 7 requests guarantee a 429 even if they straddle a minute boundary.
		for (int i = 0; i < 7; i++) {
			statuses.add(post("10.0.0.3", "{\"message\": \"What does he work on?\"}").statusCode());
		}
		assertThat(statuses.getFirst()).isEqualTo(200);
		assertThat(statuses).contains(429).containsOnly(200, 429);
	}

	private HttpResponse<String> post(String visitorIp, String json) throws Exception {
		HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/chat"))
			.header("Content-Type", "application/json")
			.header("Accept", "text/event-stream")
			.header("CF-Connecting-IP", visitorIp)
			.POST(HttpRequest.BodyPublishers.ofString(json))
			.build();
		return http.send(request, HttpResponse.BodyHandlers.ofString());
	}

	@TestConfiguration
	static class FakeModels {

		@Bean
		ChatModel chatModel() {
			return new ChatModel() {
				@Override
				public ChatResponse call(Prompt prompt) {
					return reply("Hello from Sherdil");
				}

				@Override
				public Flux<ChatResponse> stream(Prompt prompt) {
					return Flux.just(reply("Hello "), reply("from Sherdil"));
				}
			};
		}

		@Bean
		EmbeddingModel embeddingModel() {
			return new EmbeddingModel() {
				@Override
				public EmbeddingResponse call(EmbeddingRequest request) {
					List<Embedding> out = new ArrayList<>();
					List<String> inputs = request.getInstructions();
					for (int i = 0; i < inputs.size(); i++) {
						out.add(new Embedding(vector(inputs.get(i)), i));
					}
					return new EmbeddingResponse(out);
				}

				@Override
				public float[] embed(Document document) {
					return vector(document.getText());
				}

				public int dimensions() {
					return 768;
				}
			};
		}

		private static ChatResponse reply(String text) {
			return new ChatResponse(List.of(new Generation(new AssistantMessage(text))));
		}

		/** Bag-of-words hashed into 768 dims: similar texts get similar vectors, deterministically. */
		private static float[] vector(String text) {
			float[] v = new float[768];
			for (String word : text.toLowerCase(Locale.ROOT).split("\\W+")) {
				if (!word.isEmpty()) {
					v[Math.floorMod(word.hashCode(), 768)] += 1f;
				}
			}
			v[0] += 0.01f; // never all zeros (cosine distance is undefined for a zero vector)
			return v;
		}

	}

}
