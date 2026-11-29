-- pgvector extension (available on Neon and in the pgvector/pgvector Docker image)
CREATE EXTENSION IF NOT EXISTS vector;

-- Layout expected by Spring AI's PgVectorStore: id, content, metadata, embedding.
-- 768 dimensions = gemini-embedding-001 with output dimensionality 768.
CREATE TABLE IF NOT EXISTS vector_store (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content   TEXT,
    metadata  JSON,
    embedding VECTOR(768)
);

CREATE INDEX IF NOT EXISTS vector_store_embedding_hnsw
    ON vector_store USING hnsw (embedding vector_cosine_ops);
