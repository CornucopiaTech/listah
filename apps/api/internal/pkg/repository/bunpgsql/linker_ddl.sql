DROP TABLE apps.filter_tags;
DROP TABLE apps.item_tags;


CREATE TABLE IF NOT EXISTS apps.item_tags(
	user_id VARCHAR,
	item_id VARCHAR REFERENCES apps.items(id),
	tag_id VARCHAR REFERENCES apps.tags(id),
	is_active BOOLEAN,
	CONSTRAINT item_tags_unique_record UNIQUE(user_id, item_id, tag_id)
);


 CREATE TABLE IF NOT EXISTS apps.filter_tags(
	user_id VARCHAR,
	filter_id VARCHAR REFERENCES apps.filters(id),
	tag_id VARCHAR REFERENCES apps.tags(id),
	is_active BOOLEAN,
	CONSTRAINT filter_tags_unique_record UNIQUE(user_id, filter_id, tag_id)
);

 CREATE TABLE IF NOT EXISTS apps.tag_props(
	user_id VARCHAR,
	tag_id VARCHAR REFERENCES apps.tags(id),
	prop_name VARCHAR,
	is_active BOOLEAN,
	CONSTRAINT tag_props_unique_record UNIQUE(user_id, tag_id, prop_name)
);



TRUNCATE TABLE apps.tag_props;
TRUNCATE TABLE apps.item_tags;
TRUNCATE TABLE apps.filter_tags;




INSERT INTO apps.item_tags(user_id, tag_id, item_id, is_active)
SELECT t.user_id, t.id, i.id, 'TRUE' is_active
FROM apps.tags t
INNER JOIN apps.items i ON EXISTS (
	SELECT 1
	FROM jsonb_array_elements_text(i.tags::JSONB) AS it_tags
	WHERE it_tags::JSONB->>'id' = t.id AND t.user_id = i.user_id
)
ON CONFLICT (user_id, tag_id, item_id)
DO NOTHING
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
