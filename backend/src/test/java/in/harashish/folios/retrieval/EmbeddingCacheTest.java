package in.harashish.folios.retrieval;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class EmbeddingCacheTest {

	@Test
	void encodeDecodeRoundTrips() {
		float[] vector = { 0.1f, -2.5f, 3.75e-4f, 0f };

		assertThat(EmbeddingCache.decode(EmbeddingCache.encode(vector))).containsExactly(vector);
	}

	@Test
	void normalizeIgnoresCaseAndSpacing() {
		assertThat(EmbeddingCache.normalize("  What does   Ashu\nwork on? "))
			.isEqualTo(EmbeddingCache.normalize("what does ashu work on?"));
	}

	@Test
	void pgVectorLiteralFormat() {
		assertThat(ContextRetriever.toPgVector(new float[] { 1f, -0.5f })).isEqualTo("[1.0,-0.5]");
	}

}
