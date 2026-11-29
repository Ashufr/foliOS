package in.harashish.folios.retrieval;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;
import in.harashish.folios.logging.Steps;

/**
 * Finds the content sections closest to a question.
 * Facts and jokes are searched separately so a joke never pushes out a fact.
 * The query is plain SQL over pgvector (cosine distance, HNSW index), with the question vector from {@link EmbeddingCache}.
 */
@Component
public class ContextRetriever {

	public record Hit(String section, String text, double score) {
	}

	public record Context(List<Hit> facts, List<Hit> jokes) {

		public boolean isEmpty() {
			return facts.isEmpty() && jokes.isEmpty();
		}

		/** The text that replaces {context} in the system prompt. */
		public String render() {
			if (isEmpty()) {
				return "(Nothing in Ashu's notes matches this question.)";
			}
			StringBuilder sb = new StringBuilder();
			if (!facts.isEmpty()) {
				sb.append("FACTS\n").append(facts.stream().map(Hit::text).collect(Collectors.joining("\n\n")));
			}
			if (!jokes.isEmpty()) {
				sb.append(sb.isEmpty() ? "" : "\n\n")
					.append("JOKE (optional: if it fits, add it after the answer, almost word for word)\n")
					.append(jokes.stream().map(j -> "\"" + j.text() + "\"").collect(Collectors.joining("\n")));
			}
			return sb.toString();
		}

	}

	private static final String SEARCH_SQL = """
			SELECT metadata->>'section' AS section, content, 1 - (embedding <=> ?::vector) AS score
			FROM vector_store
			WHERE metadata->>'kind' = ?
			ORDER BY embedding <=> ?::vector
			LIMIT ?
			""";

	private static final Logger log = LoggerFactory.getLogger(ContextRetriever.class);

	private final JdbcTemplate jdbc;
	private final EmbeddingCache embeddings;
	private final FoliosProperties.Retrieval props;

	public ContextRetriever(JdbcTemplate jdbc, EmbeddingCache embeddings, FoliosProperties props) {
		this.jdbc = jdbc;
		this.embeddings = embeddings;
		this.props = props.retrieval();
	}

	/**
	 * @param question         the visitor's new message
	 * @param previousQuestion their previous message, if any, so follow-ups like "and his hobbies?" still match
	 */
	public Context retrieve(String question, String previousQuestion) {
		long started = System.nanoTime();
		boolean followUp = previousQuestion != null && !previousQuestion.isBlank();
		String query = followUp ? previousQuestion + "\n" + question : question;
		float[] embedding = Steps.run(log, followUp ? "Embed question (with previous question)" : "Embed question",
				() -> embeddings.embed(query), v -> v.length + " dims");
		String vector = toPgVector(embedding);
		List<Hit> jokeSections = search(vector, "joke", props.jokesTopK(), props.jokesThreshold());
		Context context = new Context(search(vector, "fact", props.factsTopK(), props.factsThreshold()),
				jokeSections.stream().map(section -> pickOneJoke(section, question)).toList());
		context.jokes().forEach(j -> log.info("  Joke picked from \"{}\": \"{}\"", j.section(), j.text()));

		long ms = (System.nanoTime() - started) / 1_000_000;
		if (context.isEmpty()) {
			log.info("  Retrieval: nothing above the thresholds ({} ms){}", ms, followUp ? ", follow-up" : "");
		}
		else {
			log.info("  Retrieval: {} facts {}, {} jokes {} ({} ms){}", context.facts().size(),
					summary(context.facts()), context.jokes().size(), summary(context.jokes()), ms,
					followUp ? ", follow-up" : "");
		}
		return context;
	}

	/** "[Chess 0.72, Cricket 0.68]": which sections matched and how closely. */
	private static String summary(List<Hit> hits) {
		return hits.stream()
			.map(h -> h.section() + " " + String.format(Locale.ROOT, "%.2f", h.score()))
			.collect(Collectors.joining(", ", "[", "]"));
	}

	private List<Hit> search(String vector, String kind, int topK, double threshold) {
		if (topK <= 0) {
			return List.of();
		}
		List<Hit> candidates = Steps.run(log, "DB query: nearest " + kind + "s (top " + topK + ")",
				() -> jdbc.query(SEARCH_SQL,
						(rs, i) -> new Hit(rs.getString("section"), rs.getString("content"), rs.getDouble("score")),
						vector, kind, vector, topK),
				rows -> rows.size() + " rows");
		if (log.isDebugEnabled()) {
			log.debug("  {} candidates (threshold {}): {}", kind, threshold, summary(candidates));
		}
		return candidates.stream().filter(h -> h.score() >= threshold).toList();
	}

	/**
	 * A joke section holds several jokes ("- ..." lines). Handing the model all of them makes it blend
	 * them into a new, weaker joke, so we choose one here: the line sharing the most words with the
	 * question, picking randomly among ties so repeat visitors hear different jokes.
	 */
	static Hit pickOneJoke(Hit section, String question) {
		List<String> jokes = section.text()
			.lines()
			.map(String::strip)
			.filter(l -> l.startsWith("- "))
			.map(l -> l.substring(2).strip().replaceAll("\\*([^*]+)\\*", "$1")) // drop *italics* markers
			.filter(l -> !l.isEmpty())
			.toList();
		if (jokes.isEmpty()) {
			return section;
		}
		Set<String> words = significantWords(question);
		int best = jokes.stream().mapToInt(j -> overlap(j, words)).max().orElse(0);
		List<String> top = jokes.stream().filter(j -> overlap(j, words) == best).toList();
		String joke = top.get(ThreadLocalRandom.current().nextInt(top.size()));
		return new Hit(section.section(), joke, section.score());
	}

	private static Set<String> significantWords(String text) {
		return Arrays.stream(text.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}]+"))
			.filter(w -> w.length() > 3)
			.collect(Collectors.toSet());
	}

	private static int overlap(String joke, Set<String> words) {
		String lower = joke.toLowerCase(Locale.ROOT);
		return (int) words.stream().filter(lower::contains).count();
	}

	static String toPgVector(float[] v) {
		StringBuilder sb = new StringBuilder(v.length * 10).append('[');
		for (int i = 0; i < v.length; i++) {
			if (i > 0) {
				sb.append(',');
			}
			sb.append(v[i]);
		}
		return sb.append(']').toString();
	}

}
