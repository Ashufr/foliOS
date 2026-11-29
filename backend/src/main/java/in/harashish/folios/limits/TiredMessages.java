package in.harashish.folios.limits;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import in.harashish.folios.config.FoliosProperties;

/** Sherdil's pre-written "too tired" replies, sent when the Gemini budget is used up. No model call is made. */
@Component
public class TiredMessages {

	private final List<String> messages;

	public TiredMessages(FoliosProperties props) {
		this.messages = load(props);
		if (messages.isEmpty()) {
			throw new IllegalStateException("No tired messages found in " + props.quota().tiredMessagesFile());
		}
		LoggerFactory.getLogger(TiredMessages.class).debug("Loaded {} tired messages", messages.size());
	}

	public String random() {
		return messages.get(ThreadLocalRandom.current().nextInt(messages.size()));
	}

	List<String> all() {
		return messages;
	}

	private static List<String> load(FoliosProperties props) {
		try {
			String text = props.quota().tiredMessagesFile().getContentAsString(StandardCharsets.UTF_8);
			return text.lines().map(String::strip).filter(l -> !l.isEmpty() && !l.startsWith("#")).toList();
		}
		catch (IOException e) {
			throw new UncheckedIOException(e);
		}
	}

}
