package in.harashish.folios.content;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Splits a markdown file into one chunk per `##` section. Anything before the first `##`
 * (the title and editor notes) is skipped, and `###` and deeper stay inside their section.
 */
public final class MarkdownChunker {

	private MarkdownChunker() {
	}

	public static List<Chunk> chunk(String source, String kind, String markdown) {
		List<Chunk> chunks = new ArrayList<>();
		Map<String, Integer> seen = new HashMap<>();
		String heading = null;
		StringBuilder body = new StringBuilder();

		for (String line : markdown.split("\\R", -1)) {
			if (line.startsWith("## ")) {
				add(chunks, seen, source, kind, heading, body);
				heading = line.substring(3).strip();
				body.setLength(0);
			}
			else if (heading != null) {
				body.append(line).append('\n');
			}
		}
		add(chunks, seen, source, kind, heading, body);
		return chunks;
	}

	private static void add(List<Chunk> out, Map<String, Integer> seen, String source, String kind, String heading,
			CharSequence body) {
		if (heading == null) {
			return;
		}
		String content = body.toString().strip();
		if (content.isEmpty()) {
			return;
		}
		// Two sections with the same heading still get distinct, stable ids.
		int n = seen.merge(heading, 1, Integer::sum);
		String key = source + "#" + heading + (n > 1 ? "#" + n : "");
		String text = "## " + heading + "\n" + content;
		out.add(new Chunk(UUID.nameUUIDFromBytes(key.getBytes(StandardCharsets.UTF_8)).toString(), source, kind,
				heading, text, sha256(text)));
	}

	public static String sha256(String s) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		}
		catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException(e);
		}
	}

}
