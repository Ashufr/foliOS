package in.harashish.folios;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@Disabled("Needs Postgres + Redis + GEMINI_API_KEY; switch to Testcontainers once Docker is installed")
class FoliosApiApplicationTests {

	@Test
	void contextLoads() {
	}

}
