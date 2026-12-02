-- Runs once, on the first start of an empty Postgres volume.
-- "folios" (prod) is created by POSTGRES_DB; this adds the database used for laptop development.
CREATE DATABASE folios_dev OWNER folios;
