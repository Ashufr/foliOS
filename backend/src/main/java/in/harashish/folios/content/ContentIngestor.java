package in.harashish.folios.content;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;
import in.harashish.folios.logging.Steps;

/**
 * Keeps the vector store in sync with content/*.md on startup.
 * Each `##` section is compared by hash: new or edited sections are embedded, removed ones are deleted,
 * and unchanged ones cost nothing (no embedding call).
 */
@Component
public class ContentIngestor implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(ContentIngestor.class);

	private final FoliosProperties props;
	private final VectorStore vectorStore;
	private final JdbcTemplate jdbc;

	public ContentIngestor(FoliosProperties props, VectorStore vectorStore, JdbcTemplate jdbc) {
		this.props = props;
		this.vectorStore = vectorStore;
		this.jdbc = jdbc;
	}

	public record SyncResult(int total, int embedded, int deleted) {
	}

	@Override
	public void run(ApplicationArguments args) {
		if (props.content().ingestOnStartup()) {
			sync();
		}
	}

	public SyncResult sync() {
		long started = System.nanoTime();
		log.info("[START] Content sync");

		List<Chunk> chunks = Steps.run(log,
				"Read and chunk " + props.content().sources().stream().map(s -> s.location().getFilename()).toList(),
				this::loadChunks, c -> c.size() + " sections");

		Map<String, String> stored = Steps.run(log, "DB query: load stored section hashes", () -> {
			Map<String, String> rows = new HashMap<>();
			jdbc.query("SELECT id::text AS id, metadata->>'hash' AS hash FROM vector_store",
					rs -> {
						rows.put(rs.getString("id"), rs.getString("hash"));
					});
			return rows;
		}, rows -> rows.size() + " rows");

		Set<String> current = chunks.stream().map(Chunk::id).collect(Collectors.toSet());
		List<Chunk> changed = chunks.stream().filter(c -> !Objects.equals(stored.get(c.id()), c.hash())).toList();
		List<String> removed = stored.keySet().stream().filter(id -> !current.contains(id)).toList();
		log.info("Content diff: {} new or changed, {} unchanged, {} removed", changed.size(),
				chunks.size() - changed.size(), removed.size());

		// Edited sections are deleted and re-added rather than relying on upsert semantics.
		List<String> toDelete = new ArrayList<>(removed);
		changed.stream().map(Chunk::id).filter(stored::containsKey).forEach(toDelete::add);

		if (log.isDebugEnabled()) {
			changed.forEach(c -> log.debug("  {} {} / {}", stored.containsKey(c.id()) ? "changed" : "new    ",
					c.source(), c.section()));
			removed.forEach(id -> log.debug("  removed {}", id));
		}

		if (!toDelete.isEmpty()) {
			Steps.run(log, "DB delete: " + toDelete.size() + " old rows", () -> vectorStore.delete(toDelete));
		}
		if (!changed.isEmpty()) {
			List<Document> docs = changed.stream().map(ContentIngestor::toDocument).toList();
			Steps.run(log, "Gemini embed + DB insert: " + docs.size() + " sections", () -> vectorStore.add(docs));
		}

		log.info("[DONE ] Content sync: {} sections, {} embedded, {} unchanged, {} removed ({} ms)", chunks.size(),
				changed.size(), chunks.size() - changed.size(), removed.size(),
				(System.nanoTime() - started) / 1_000_000);
		return new SyncResult(chunks.size(), changed.size(), removed.size());
	}

	List<Chunk> loadChunks() {
		List<Chunk> all = new ArrayList<>();
		for (FoliosProperties.Source source : props.content().sources()) {
			try {
				String markdown = source.location().getContentAsString(StandardCharsets.UTF_8);
				all.addAll(MarkdownChunker.chunk(source.location().getFilename(), source.kind(), markdown));
			}
			catch (IOException e) {
				throw new UncheckedIOException("Can't read " + source.location(), e);
			}
		}
		return all;
	}

	private static Document toDocument(Chunk c) {
		return Document.builder()
			.id(c.id())
			.text(c.text())
			.metadata(Map.of("source", c.source(), "kind", c.kind(), "section", c.section(), "hash", c.hash()))
			.build();
	}

}
