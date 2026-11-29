package in.harashish.folios.chat;

import java.util.List;

/** Body of POST /api/chat. Validated and trimmed in {@link ChatController}, not with bean validation, so errors stay plain HTTP 400s. */
public record ChatRequest(String message, List<Turn> history) {

	public record Turn(String role, String content) {
	}

}
