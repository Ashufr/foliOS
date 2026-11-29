package in.harashish.folios.chat;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class ChatControllerTest {

	@Test
	void detectsGeminiQuotaErrorsAnywhereInTheCauseChain() {
		var wrapped = new RuntimeException("stream failed", new IllegalStateException("429 RESOURCE_EXHAUSTED"));

		assertThat(ChatController.isQuotaError(wrapped)).isTrue();
		assertThat(ChatController.isQuotaError(new RuntimeException("connection reset"))).isFalse();
	}

	@Test
	void prefersCloudflareVisitorIp() {
		var request = new MockHttpServletRequest();
		request.setRemoteAddr("172.18.0.5");
		assertThat(ChatController.clientIp(request)).isEqualTo("172.18.0.5");

		request.addHeader("CF-Connecting-IP", "49.36.1.2");
		assertThat(ChatController.clientIp(request)).isEqualTo("49.36.1.2");
	}

}
