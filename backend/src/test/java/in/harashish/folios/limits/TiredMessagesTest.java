package in.harashish.folios.limits;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.ZoneId;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import in.harashish.folios.config.FoliosProperties;

class TiredMessagesTest {

	@Test
	void loadsMessagesWithoutCommentsOrBlankLines() {
		var quota = new FoliosProperties.Quota(1000, 25, ZoneId.of("America/Los_Angeles"), Duration.ofMinutes(5),
				new ClassPathResource("prompts/tired-messages.txt"));
		var props = new FoliosProperties(null, null, null, quota, null, null);

		TiredMessages tired = new TiredMessages(props);

		assertThat(tired.all()).hasSizeGreaterThan(40)
			.allSatisfy(m -> assertThat(m).isNotBlank().doesNotStartWith("#"));
		assertThat(tired.all()).contains(tired.random());
	}

}
