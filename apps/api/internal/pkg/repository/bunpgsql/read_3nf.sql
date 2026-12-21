
-- 3 NF Link table
SELECT
  tg.id, tg.user_id, tg."name", tg.props::VARCHAR props
	,tg.updated_at, tg.soft_delete
  ,SUM(CASE WHEN ti.tag_id IS NOT NULL THEN 1 ELSE 0 END) count
FROM apps.tags tg
  LEFT JOIN apps.item_tags ti ON ti.tag_id = tg.id AND ti.user_id = tg.user_id
GROUP BY 1, 2, 3, 4, 5, 6
;


SELECT
  f.id, f.user_id, f."name", f.updated_at, f.soft_delete
  ,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
     'id', it.tag_id, 'user_id', it.user_id, 'name', it.tag_name
   )) tag_objs
  ,SUM(CASE WHEN it.tag_id IS NOT NULL THEN 1 ELSE 0 END) count
FROM apps.filters f
  LEFT JOIN apps.filter_tags ft ON ft.filter_id = f.id AND ft.user_id = f.user_id
  LEFT JOIN apps.item_tags it ON it.tag_id = ft.tag_id AND it.user_id = ft.user_id
GROUP BY 1, 2, 3, 4, 5
;









--
SELECT
  f.id, f.user_id, f."name", f.updated_at, f.soft_delete
  ,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
     'id', it.tag_id, 'user_id', it.user_id, 'name', it.tag_name
   )::VARCHAR) tag_objs
  ,SUM(CASE WHEN it.tag_id IS NOT NULL THEN 1 ELSE 0 END) count
FROM apps.filters f
  LEFT JOIN apps.filter_tags ft ON ft.filter_id = f.id AND ft.user_id = f.user_id
  LEFT JOIN apps.item_tags it ON it.tag_id = ft.tag_id AND it.user_id = ft.user_id
GROUP BY 1, 2, 3, 4, 5
;














  cte := `
		WITH filters AS (
			SELECT *
			FROM apps.filters sf
			WHERE sf.user_id = '` + s.UserId + `' ` + idFilter + `
				AND (sf.soft_delete = false OR sf.soft_delete IS NULL)
		)
		,items AS (
			SELECT *
			FROM apps.items it
			WHERE it.user_id = '` + s.UserId + `'
				AND (it.soft_delete = false OR it.soft_delete IS NULL)
		)
	`
	query := `
		SELECT
			sf.id, sf.user_id, sf."name", sf.updated_at, sf.soft_delete
			,sf.tags::VARCHAR tags
			,SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
		FROM filters sf
			LEFT JOIN items it ON EXISTS (
				SELECT 1
				FROM JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB) AS sf_tags
				JOIN JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB) AS it_tags
				ON sf_tags::JSONB->>'id' = it_tags::JSONB->>'id'
			)
		GROUP BY 1, 2, 3, 4, 5, 6
	`
