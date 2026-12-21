TRUNCATE TABLE apps.items;
TRUNCATE TABLE apps.tags;
TRUNCATE TABLE apps.filters;


SELECT * FROM apps.items limit 20;
SELECT * FROM apps.tags;
SELECT * FROM apps.filters;


SELECT 'tags' tname, COUNT(*) FROM apps.tags GROUP BY 1 UNION ALL
SELECT 'tags', COUNT(*) FROM apps.tag_props GROUP BY 1 UNION ALL
SELECT 'items', COUNT(*) FROM apps.items GROUP BY 1 UNION ALL
SELECT 'items', COUNT(*) FROM apps.item_tags GROUP BY 1 UNION ALL
SELECT 'items', COUNT(*) FROM apps.item_props GROUP BY 1 UNION ALL
SELECT 'filters', COUNT(*) FROM apps.filters GROUP BY 1 UNION ALL
SELECT 'filters', COUNT(*) FROM apps.filter_tags GROUP BY 1 
;

-- Inefficient
SELECT
  sf.id, sf.user_id, sf."name", sf.updated_at, sf.soft_delete
  ,sf.tags::VARCHAR tags
  ,SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
FROM apps.filters sf
  LEFT JOIN apps.items it ON EXISTS (
    SELECT 1
    FROM JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB) AS sf_tags
    JOIN JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB) AS it_tags
    ON sf_tags->>'id' = it_tags->>'id' AND it.user_id = sf.user_id
  )
GROUP BY 1, 2, 3, 4, 5, 6
;











-- JSON_AGG(DISTINCT





SELECT
  sf.id, sf.name, sf.tags::VARCHAR
  , SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
  --  ,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
  --    'id', tg.id, 'user_id', tg.user_id, 'name', tg."name"
  --    ,'props', tg.props::VARCHAR, 'soft_delete', tg.soft_delete
  --  )::VARCHAR) tag_objs
  --  ,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
  --    'id', it.id, 'name', it."name" ,'tags', it.tags::VARCHAR
  --  )::VARCHAR) item_objs
FROM apps.filters sf
  LEFT JOIN apps.tags tg ON EXISTS (
		SELECT 1
		FROM jsonb_array_elements_text(sf.tags::JSONB) AS sf_tags
			WHERE sf_tags = tg.id AND sf.user_id = tg.user_id
	)
	LEFT JOIN apps.items it ON EXISTS (
		SELECT 1
		FROM jsonb_array_elements_text(sf.tags::JSONB) AS sf_tags
			JOIN jsonb_array_elements_text(it.tags::JSONB) AS it_tags
				ON sf_tags = it_tags AND sf.user_id = it.user_id
	)
GROUP BY 1, 2, 3
