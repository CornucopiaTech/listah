DROP TABLE apps.filter_tags;
DROP TABLE apps.item_tags;


CREATE TABLE IF NOT EXISTS apps.item_tags(
	user_id VARCHAR,
	item_id VARCHAR,
	tag_id VARCHAR,
	item_name VARCHAR,
	tag_name VARCHAR,
	CONSTRAINT item_tags_unique_record UNIQUE(user_id, tag_id, item_id)
);


 CREATE TABLE IF NOT EXISTS apps.filter_tags(
	user_id VARCHAR,
	filter_id VARCHAR,
	tag_id VARCHAR,
	filter_name VARCHAR,
	tag_name VARCHAR,
	CONSTRAINT filter_tags_unique_record UNIQUE(user_id, tag_id, filter_id)
);


TRUNCATE TABLE apps.item_tags;
TRUNCATE TABLE apps.filter_tags;

INSERT INTO apps.item_tags(user_id, tag_id, tag_name, item_id, item_name)
SELECT t.user_id, t.id, t.name, i.id, i.name
FROM apps.tags t
INNER JOIN apps.items i ON EXISTS (
	SELECT 1
	FROM jsonb_array_elements_text(i.tags::JSONB) AS it_tags
	WHERE it_tags::JSONB->>'id' = t.id AND t.user_id = i.user_id
)
ON CONFLICT (user_id, tag_id, item_id)
DO UPDATE SET
	tag_name = EXCLUDED.tag_name,
	item_name = EXCLUDED.item_name
;


INSERT INTO apps.filter_tags(user_id, tag_id, tag_name, filter_id, filter_name)
SELECT t.user_id, t.id, t.name, f.id, f.name
FROM apps.tags t
INNER JOIN apps.filters f ON EXISTS (
	SELECT 1
	FROM jsonb_array_elements_text(f.tags::JSONB) AS it_tags
	WHERE it_tags::JSONB->>'id' = t.id AND t.user_id = f.user_id
)
ON CONFLICT (user_id, tag_id, filter_id)
DO UPDATE SET
	tag_name = EXCLUDED.tag_name,
	filter_name = EXCLUDED.filter_name
;
