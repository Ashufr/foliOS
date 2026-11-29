package in.harashish.folios.content;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;

class MarkdownChunkerTest {

	private static final String MD = """
			# Title

			> Editor note, skipped.

			## Chess
			Plays around 700.

			### Openings
			Danish Gambit.

			## Empty section

			## Cricket
			Fast bowler.
			""";

	@Test
	void splitsOneChunkPerSecondLevelHeading() {
		List<Chunk> chunks = MarkdownChunker.chunk("facts.md", "fact", MD);

		assertThat(chunks).extracting(Chunk::section).containsExactly("Chess", "Cricket");
		assertThat(chunks.getFirst().text()).startsWith("## Chess\n").contains("### Openings", "Danish Gambit");
		assertThat(chunks).allSatisfy(c -> {
			assertThat(c.kind()).isEqualTo("fact");
			assertThat(c.source()).isEqualTo("facts.md");
		});
	}

	@Test
	void idsAreStableAndHashesTrackContent() {
		Chunk before = MarkdownChunker.chunk("facts.md", "fact", MD).getFirst();
		Chunk again = MarkdownChunker.chunk("facts.md", "fact", MD).getFirst();
		Chunk edited = MarkdownChunker.chunk("facts.md", "fact", MD.replace("700", "750")).getFirst();

		assertThat(again.id()).isEqualTo(before.id());
		assertThat(again.hash()).isEqualTo(before.hash());
		assertThat(edited.id()).isEqualTo(before.id());
		assertThat(edited.hash()).isNotEqualTo(before.hash());
	}

	@Test
	void duplicateHeadingsGetDistinctIds() {
		List<Chunk> chunks = MarkdownChunker.chunk("jokes.md", "joke", "## Jokes\nA\n## Jokes\nB\n");

		assertThat(chunks).hasSize(2);
		assertThat(chunks.get(0).id()).isNotEqualTo(chunks.get(1).id());
	}

}
