# Sherdil API image.
#
# The JAR is built outside Docker first (./mvnw package): the pom pulls ../content/*.md into the JAR,
# which a backend-only build context could not see. CI (.github/workflows/backend.yml) does both steps.
#
#   ./mvnw -B package -DskipTests
#   docker build -t folios-api .

# --- Stage 1: split the fat JAR into layers, so a code-only change re-pulls a few MB, not every dependency ---
FROM eclipse-temurin:25-jre AS extract
WORKDIR /build
COPY target/folios-api-*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# --- Stage 2: the runtime image ---
FROM eclipse-temurin:25-jre

RUN groupadd --system --gid 10001 spring \
	&& useradd --system --uid 10001 --gid spring --no-create-home spring

WORKDIR /app
# Least to most frequently changed, for better layer caching.
COPY --from=extract /build/extracted/dependencies/ ./
COPY --from=extract /build/extracted/spring-boot-loader/ ./
COPY --from=extract /build/extracted/snapshot-dependencies/ ./
COPY --from=extract /build/extracted/application/ ./

USER spring:spring

# Size the heap from the container's memory limit (compose sets 1536m -> ~920 MB heap),
# and exit on OOM so Docker restarts a clean JVM instead of keeping a broken one.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+ExitOnOutOfMemoryError" \
	SPRING_PROFILES_ACTIVE=prod \
	LOG_COLORS=never \
	PORT=8080

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "application.jar"]
