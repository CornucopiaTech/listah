package bunpgsql

import (
	"context"
	"cornucopia/listah/internal/pkg/logging"
	model "cornucopia/listah/internal/pkg/model/v1"
	"fmt"
	"strings"

	"github.com/pkg/errors"
	"github.com/uptrace/bun"
	"go.opentelemetry.io/otel"
)

var svcName string = "PgDB"

type Item interface {
	Read(ctx context.Context, m *[]*model.Item, s *model.RepoSearch) (int, error)
	Upsert(ctx context.Context, m *[]*model.Item) (interface{}, error)
}

type item struct {
	db     *bun.DB
	logger *logging.Factory
}

func (a *item) Read(ctx context.Context, m *[]*model.Item, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("item-repository").Start(ctx, "ItemRepository Read")
	defer span.End()

	var activity = "ItemRead"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND i.id = '%v' `, s.Id)
	}
	cte := ` `

	query := `
		SELECT
			i.id ,i.user_id ,i.name, i.soft_delete, i.updated_at
			,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
				'key', ip.prop_key, 'value', ip.prop_value
			)) props
			,JSON_AGG(DISTINCT JSONB_BUILD_OBJECT(
				'id', t.id, 'user_id', t.user_id,  'name', t."name"
			)) tags
		FROM apps.items i
			LEFT JOIN apps.item_tags it
				ON i.id = it.item_id
				AND i.user_id = it.user_id
			LEFT JOIN apps.item_props ip
				ON i.id = ip.item_id
				AND i.user_id = ip.user_id
			LEFT JOIN apps.tags t
				ON t.id = it.tag_id 
				AND t.user_id = it.user_id
		WHERE i.user_id = '` + s.UserId + `' ` + idFilter + `
			AND (i.soft_delete = false OR i.soft_delete IS NULL)
			AND (
				i.reactivate_at IS NULL OR 
				(i.reactivate_at IS NOT NULL AND i.reactivate_at::DATE <= CURRENT_DATE)
			)
		GROUP BY 1, 2, 3, 4, 5
	`

	if s.Text != "" {
		n := `AND i.name LIKE '%` + s.Text + `%' `
		query = query + n
	}

	countq := cte + `SELECT COUNT(*) row_count FROM (` + query + `)`
	recCnt := []*model.RowCount{}
	err := a.db.NewRaw(countq).Scan(ctx, &recCnt)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred while getting total population", errors.Cause(err).Error())
		return 0, err
	}

	if s.Sort != "" {
		query = query + fmt.Sprintf(` ORDER BY %v `, s.Sort)
	}
	if s.Limit > 0 {
		query = query + fmt.Sprintf(` LIMIT %d `, s.Limit)
	}
	if s.Offset > 0 {
		query = query + fmt.Sprintf(` OFFSET %d `, s.Offset)
	}

	err = a.db.NewRaw(cte+query).Scan(ctx, m)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		return 0, err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return recCnt[0].RowCount, nil
}

func (a *item) Upsert(ctx context.Context, m *[]*model.Item) (interface{}, error) {
	ctx, span := otel.Tracer("item-repository").Start(ctx, "ItemRepository Upsert")
	defer span.End()

	var activity = "ItemUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	if len(*m) == 0 {
		a.logger.LogInfo(ctx, svcName, activity, "No items to upsert")
		return nil, nil
	}

	col := []string{"id", "user_id", "name", "tags", "props", "reactivate_at", "soft_delete", "updated_by", "updated_at"}
	values := a.db.NewValues(m).Column(col...)

	query := `
    WITH raw_data(
				"id", "user_id", "name", "tags", "props", "reactivate_at", "soft_delete", "updated_by", "updated_at"
			) AS ( ? )
    ,pre_unnest_data AS (
      SELECT
        "id", user_id, "name", tagsb, propsb, reactivate_at, soft_delete, updated_by, updated_at
      FROM raw_data
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB) AS tagsb ON TRUE
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(props::JSONB) AS propsb ON TRUE
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", reactivate_at, 
				soft_delete, updated_by, updated_at,
        tagsb, propsb,
        propsb::JSONB->>'prop_key' prop_key,
        propsb::JSONB->>'prop_value' prop_value,
        tagsb::JSONB->>'id' tag_id
      FROM pre_unnest_data
    )
    ,core_upsert AS (
      INSERT INTO apps.items (
				"id", user_id, "name", reactivate_at, soft_delete, 
				updated_by, updated_at
			)
      SELECT "id", user_id, "name", reactivate_at, soft_delete, updated_by, updated_at
      FROM raw_data
      ON CONFLICT ("id", user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
        reactivate_at = EXCLUDED.reactivate_at,
        soft_delete = EXCLUDED.soft_delete,
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
			WHERE (
				apps.items."name" IS DISTINCT FROM EXCLUDED."name" OR 
				apps.items.reactivate_at IS DISTINCT FROM EXCLUDED.reactivate_at OR 
				apps.items.soft_delete IS DISTINCT FROM EXCLUDED.soft_delete OR 
				apps.items.updated_by IS DISTINCT FROM EXCLUDED.updated_by OR
				apps.items.updated_at IS DISTINCT FROM EXCLUDED.updated_at
			)
    )
    ,tags_upsert_inactive AS (
      DELETE FROM apps.item_tags tgt
      USING unnest_data src
      WHERE tgt.item_id = src.id
        AND tgt.user_id = src.user_id
        AND tgt.tag_id NOT IN (SELECT tag_id FROM unnest_data)
    )
   ,tags_upsert_active AS (
      INSERT INTO apps.item_tags (item_id, user_id, tag_id)
      SELECT DISTINCT i.id item_id, i.user_id, i.tag_id
      FROM unnest_data i
      ON CONFLICT (item_id, user_id, tag_id)
      DO NOTHING
    )
    ,props_upsert_inactive AS (
      DELETE FROM apps.item_props tgt
      USING unnest_data src
      WHERE tgt.item_id = src.id
        AND tgt.user_id = src.user_id
        AND tgt.prop_key NOT IN (SELECT prop_key FROM unnest_data)
    )
   ,props_upsert_active AS (
      INSERT INTO apps.item_props (item_id, user_id, prop_key, prop_value)
      SELECT DISTINCT i.id item_id, i.user_id, i.prop_key, i.prop_value
      FROM unnest_data i
      ON CONFLICT (item_id, user_id, prop_key)
      DO UPDATE SET
        prop_value = EXCLUDED.prop_value
      WHERE apps.item_props.prop_value IS DISTINCT FROM EXCLUDED.prop_value
    )
    SELECT * FROM unnest_data
  `

	_, err := a.db.NewRaw(query, values).Exec(ctx)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		if strings.Contains(err.Error(), "unique_violation") || strings.Contains(err.Error(), "23505") {
			// Return our safe sentinel error instead of the raw DB trace
			return nil, model.DuplicateName
		}
		return nil, err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil, nil
}
