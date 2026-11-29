package in.harashish.folios.retrieval;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;

class ContextRetrieverTest {

	private static final ContextRetriever.Hit SECTION = new ContextRetriever.Hit("Jokes: anime", """
			## Jokes: anime
			- Harashish's anime list goes from JoJo's poses to Clannad tears.
			- Ashu thinks *Haikyuu* counts as volleyball coaching.
			""", 0.7);

	@Test
	void picksTheSingleJokeClosestToTheQuestion() {
		ContextRetriever.Hit joke = ContextRetriever.pickOneJoke(SECTION, "Does he watch Haikyuu?");

		assertThat(joke.text()).isEqualTo("Ashu thinks Haikyuu counts as volleyball coaching.");
		assertThat(joke.section()).isEqualTo("Jokes: anime");
	}

	@Test
	void picksOneWholeJokeEvenWithoutOverlap() {
		ContextRetriever.Hit joke = ContextRetriever.pickOneJoke(SECTION, "Tell me something");

		assertThat(joke.text()).isIn("Harashish's anime list goes from JoJo's poses to Clannad tears.",
				"Ashu thinks Haikyuu counts as volleyball coaching.");
	}

	@Test
	void rendersTheJokeQuotedUnderItsOwnLabel() {
		var context = new ContextRetriever.Context(List.of(new ContextRetriever.Hit("Chess", "## Chess\n700", 0.8)),
				List.of(new ContextRetriever.Hit("Jokes: chess", "Ashu plays the Danish Gambit.", 0.7)));

		assertThat(context.render()).contains("FACTS\n## Chess", "JOKE (", "\"Ashu plays the Danish Gambit.\"");
	}

}
