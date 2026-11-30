-- Invoice Sheriff — D1 schema.
-- The data layer keeps JSON documents keyed by collection + id, mirroring the
-- Firestore document model of the Cloud Run build.
CREATE TABLE IF NOT EXISTS documents (
  collection TEXT NOT NULL,
  id         TEXT NOT NULL,
  data       TEXT NOT NULL,
  PRIMARY KEY (collection, id)
);
