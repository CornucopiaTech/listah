DROP TABLE IF EXISTS apps.summaries;


CREATE TABLE IF NOT EXISTS apps.summaries(
	user_id VARCHAR,
	id VARCHAR,
	"name" VARCHAR,
	object_type VARCHAR,
	count INTEGER,
	CONSTRAINT summaries_unique_id_userid_object UNIQUE(user_id, id,object_type)
);
