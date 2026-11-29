package in.harashish.folios.chat;

import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import in.harashish.folios.config.FoliosProperties;
import in.harashish.folios.logging.Steps;
import in.harashish.folios.retrieval.ContextRetriever;
import reactor.core.publisher.Flux;

/** Builds Sherdil's prompt (persona + retrieved context + recent history + question) and streams Gemma's reply. */
@Service
public class ChatService {

	private static final Logger log = LoggerFactory.getLogger(ChatService.class);

	private final ChatClient chatClient;
	private final ContextRetriever retriever;
	private final Resource systemPrompt;
	private final FoliosProperties.Chat props;
	private final String modelName;

	public ChatService(ChatClient.Builder builder, ContextRetriever retriever,
			@Value("classpath:prompts/system.st") Resource systemPrompt, FoliosProperties props,
			@Value("${spring.ai.google.genai.chat.model:the chat model}") String modelName) {
		this.chatClient = builder.build();
		this.modelName = modelName;
		this.retriever = retriever;
		this.systemPrompt = systemPrompt;
		this.props = props.chat();
	}

	/** Streams the answer as text pieces. Retrieval runs on subscription, so its errors flow through the same Flux. */
	public Flux<String> stream(String message, List<ChatRequest.Turn> history) {
		return Flux.defer(() -> {
			int turnsIn = history == null ? 0 : history.size();
			List<Message> turns = Steps.run(log, "Clean history (" + turnsIn + " turns)", () -> cleanHistory(history),
					kept -> kept.size() + " kept");
			ContextRetriever.Context context = Steps.run(log, "Retrieve context",
					() -> retriever.retrieve(message, lastUserMessage(turns)),
					c -> c.facts().size() + " facts, " + c.jokes().size() + " jokes");
			String rendered = Steps.run(log, "Build prompt", context::render,
					r -> r.length() + " context chars, " + turns.size() + " history turns");
			log.info("[START] Model: stream reply from {}", modelName);
			return chatClient.prompt()
				.system(s -> s.text(systemPrompt).param("context", rendered))
				.messages(turns)
				.user(message)
				.stream()
				.content();
		});
	}

	/**
	 * Keeps the last N turns, drops empty or unknown ones, truncates long ones, and makes sure the
	 * conversation starts with a user turn (Gemini rejects a history that opens with the model).
	 */
	List<Message> cleanHistory(List<ChatRequest.Turn> history) {
		if (history == null || history.isEmpty()) {
			return List.of();
		}
		List<ChatRequest.Turn> recent = history.subList(Math.max(0, history.size() - props.maxHistoryTurns()),
				history.size());
		List<Message> out = new ArrayList<>();
		for (ChatRequest.Turn turn : recent) {
			if (turn == null || turn.content() == null || turn.content().isBlank()) {
				continue;
			}
			String content = truncate(turn.content().strip(), props.maxTurnLength());
			if ("user".equals(turn.role())) {
				out.add(new UserMessage(content));
			}
			else if ("assistant".equals(turn.role()) && !out.isEmpty()) {
				out.add(new AssistantMessage(content));
			}
		}
		return out;
	}

	private static String lastUserMessage(List<Message> turns) {
		for (int i = turns.size() - 1; i >= 0; i--) {
			if (turns.get(i) instanceof UserMessage user) {
				return user.getText();
			}
		}
		return null;
	}

	private static String truncate(String s, int max) {
		return s.length() <= max ? s : s.substring(0, max);
	}

}
