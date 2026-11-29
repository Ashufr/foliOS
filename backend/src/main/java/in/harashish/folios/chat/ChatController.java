package in.harashish.folios.chat;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import in.harashish.folios.config.FoliosProperties;
import in.harashish.folios.limits.SiteBudget;
import in.harashish.folios.limits.TiredMessages;
import in.harashish.folios.limits.VisitorRateLimiter;
import in.harashish.folios.logging.RequestIds;
import in.harashish.folios.logging.Steps;
import jakarta.servlet.http.HttpServletRequest;
import reactor.core.Disposable;

/**
 * POST /api/chat → text/event-stream with named events:
 * token {"text"} … then done {}; or a single tired {"text"} / error {"text"}.
 * HTTP 429 = this visitor is too fast; HTTP 400 = empty or too-long message.
 *
 * Every log line of one request carries the same request id (see logback-spring.xml), and each request
 * ends with exactly one summary line: answered, tired, failed or disconnected, with timings.
 */
@RestController
public class ChatController {

	private static final Logger log = LoggerFactory.getLogger(ChatController.class);
	private static final String ERROR_TEXT = "Arre baap re, my brain glitched. Try asking again in a bit?";

	private final ChatService chat;
	private final SiteBudget budget;
	private final VisitorRateLimiter rateLimiter;
	private final TiredMessages tired;
	private final FoliosProperties.Chat props;

	public ChatController(ChatService chat, SiteBudget budget, VisitorRateLimiter rateLimiter, TiredMessages tired,
			FoliosProperties props) {
		this.chat = chat;
		this.budget = budget;
		this.rateLimiter = rateLimiter;
		this.tired = tired;
		this.props = props.chat();
	}

	@PostMapping(path = "/api/chat", consumes = MediaType.APPLICATION_JSON_VALUE,
			produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public ResponseEntity<SseEmitter> chat(@RequestBody ChatRequest request, HttpServletRequest http) {
		String rid = RequestIds.newChatId();
		MDC.put(RequestIds.KEY, rid);
		try {
			return handle(rid, request, http);
		}
		finally {
			MDC.remove(RequestIds.KEY);
		}
	}

	private ResponseEntity<SseEmitter> handle(String rid, ChatRequest request, HttpServletRequest http) {
		long started = System.nanoTime();
		String visitor = RequestIds.fingerprint(clientIp(http));
		String message = request == null || request.message() == null ? "" : request.message().strip();
		int historyTurns = request == null || request.history() == null ? 0 : request.history().size();

		log.info("[REQ] Chat request from visitor {} ({} chars, {} history turns)", visitor, message.length(),
				historyTurns);
		if (log.isDebugEnabled()) {
			log.debug("  Question: \"{}\"", abbreviate(message, 120));
		}

		boolean valid = Steps.run(log, "Validate message",
				() -> !message.isEmpty() && message.length() <= props.maxMessageLength(),
				ok -> ok ? "ok" : "invalid");
		if (!valid) {
			log.warn("[BAD] Rejected: message is {} (limit {} chars) -> 400",
					message.isEmpty() ? "empty" : message.length() + " chars", props.maxMessageLength());
			return ResponseEntity.badRequest().build();
		}
		String ip = clientIp(http);
		boolean allowed = Steps.run(log, "Visitor rate limit check", () -> rateLimiter.allow(ip),
				ok -> ok ? "allowed" : "blocked");
		if (!allowed) {
			log.warn("[RATE] Rate limited: visitor {} is asking too fast -> 429", visitor);
			return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
		}

		SseEmitter emitter = new SseEmitter(props.timeout().toMillis());

		boolean withinBudget = Steps.run(log, "Site budget check", budget::tryAcquire,
				ok -> ok ? "within budget" : "used up");
		if (!withinBudget) {
			sendFinal(emitter, "tired", tired.random());
			log.info("[TIRED] Site budget used up, sent a tired message ({} ms, no model call)", millisSince(started));
			return ResponseEntity.ok(emitter);
		}

		AtomicReference<Disposable> subscription = new AtomicReference<>();
		AtomicBoolean finished = new AtomicBoolean(false);
		AtomicInteger tokens = new AtomicInteger();
		AtomicInteger chars = new AtomicInteger();
		AtomicLong firstTokenAt = new AtomicLong();

		Runnable cancel = () -> {
			Disposable d = subscription.get();
			if (d != null) {
				d.dispose();
			}
		};
		emitter.onTimeout(() -> RequestIds.with(rid, () -> {
			if (!finished.getAndSet(true)) {
				log.warn("[TIMEOUT] Timed out after {} ms ({} chunks sent)", millisSince(started), tokens.get());
			}
			cancel.run();
		}));
		emitter.onError(e -> RequestIds.with(rid, () -> {
			if (!finished.getAndSet(true)) {
				log.info("[GONE] Visitor disconnected after {} ms ({} chunks sent)", millisSince(started), tokens.get());
			}
			cancel.run();
		}));
		emitter.onCompletion(() -> {
			finished.set(true);
			cancel.run();
		});

		log.info("[START] Answer: retrieve context, then stream the model's reply");
		subscription.set(chat.stream(message, request.history()).subscribe(
				token -> RequestIds.with(rid, () -> {
					if (finished.get()) {
						return;
					}
					if (firstTokenAt.compareAndSet(0, System.nanoTime())) {
						log.info("[DONE ] Model: first chunk after {} ms", millisSince(started));
						log.info("[START] Stream chunks to the visitor");
					}
					tokens.incrementAndGet();
					chars.addAndGet(token.length());
					if (!send(emitter, "token", token)) {
						if (!finished.getAndSet(true)) {
							log.info("[GONE] Visitor disconnected mid-answer after {} ms ({} chunks sent)",
									millisSince(started), tokens.get());
						}
						cancel.run();
					}
				}),
				error -> RequestIds.with(rid, () -> {
					if (finished.getAndSet(true)) {
						return;
					}
					if (isQuotaError(error)) {
						budget.markExhausted();
						sendFinal(emitter, "tired", tired.random());
						log.warn("[TIRED] Gemini quota exhausted (429), sent a tired message after {} ms",
								millisSince(started));
					}
					else {
						sendFinal(emitter, "error", ERROR_TEXT);
						log.error("[FAIL] Chat failed after {} ms ({} chunks sent): {}", millisSince(started),
								tokens.get(), error.toString(), error);
					}
				}),
				() -> RequestIds.with(rid, () -> {
					if (finished.getAndSet(true)) {
						return;
					}
					sendFinal(emitter, "done", null);
					log.info("[DONE ] Stream chunks to the visitor -> {} chunks, {} chars", tokens.get(), chars.get());
					long first = firstTokenAt.get();
					log.info("[OK] Answered in {} ms (first chunk {} ms, {} chunks, {} chars)", millisSince(started),
							first == 0 ? "-" : (first - started) / 1_000_000, tokens.get(), chars.get());
				})));

		return ResponseEntity.ok(emitter);
	}

	/** Behind Cloudflare Tunnel every request carries the real visitor IP in CF-Connecting-IP. */
	static String clientIp(HttpServletRequest http) {
		String cf = http.getHeader("CF-Connecting-IP");
		return cf != null && !cf.isBlank() ? cf.strip() : http.getRemoteAddr();
	}

	/** Gemini signals quota exhaustion as HTTP 429 / RESOURCE_EXHAUSTED somewhere in the cause chain. */
	static boolean isQuotaError(Throwable error) {
		for (Throwable t = error; t != null; t = t.getCause()) {
			String msg = String.valueOf(t.getMessage());
			if (msg.contains("429") || msg.contains("RESOURCE_EXHAUSTED") || msg.contains("Too Many Requests")) {
				return true;
			}
		}
		return false;
	}

	private static boolean send(SseEmitter emitter, String event, String text) {
		try {
			emitter.send(SseEmitter.event()
				.name(event)
				.data(text == null ? Map.of() : Map.of("text", text), MediaType.APPLICATION_JSON));
			return true;
		}
		catch (IOException | IllegalStateException e) {
			// The visitor closed the chat; the caller logs it once.
			return false;
		}
	}

	private static void sendFinal(SseEmitter emitter, String event, String text) {
		send(emitter, event, text);
		if (!"done".equals(event)) {
			send(emitter, "done", null);
		}
		emitter.complete();
	}

	private static long millisSince(long startNanos) {
		return (System.nanoTime() - startNanos) / 1_000_000;
	}

	private static String abbreviate(String s, int max) {
		String oneLine = s.replaceAll("\\s+", " ");
		return oneLine.length() <= max ? oneLine : oneLine.substring(0, max) + "…";
	}

}
