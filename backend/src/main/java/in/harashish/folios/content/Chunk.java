package in.harashish.folios.content;

/**
 * One retrievable section of a content file.
 *
 * @param id      stable UUID derived from source + heading, so the same section keeps its row across restarts
 * @param source  file name, e.g. "facts.md"
 * @param kind    "fact" or "joke"
 * @param section the `##` heading text
 * @param text    heading plus body, exactly what gets embedded
 * @param hash    SHA-256 of {@code text}; a changed hash means the section needs re-embedding
 */
public record Chunk(String id, String source, String kind, String section, String text, String hash) {
}
