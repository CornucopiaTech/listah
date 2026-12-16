package bunpgsql

import (
	"context"
	"fmt"
	"strings"

	"github.com/pkg/errors"
	"github.com/uptrace/bun"
	"go.opentelemetry.io/otel"

	"cornucopia/listah/internal/pkg/logging"
	model "cornucopia/listah/internal/pkg/model/v1"
)

type Filter interface {
	Read(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error)
	ReadSummary(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error)
	Upsert(ctx context.Context, m *[]*model.Filter) (interface{}, error)
}

type filter struct {
	db     *bun.DB
	logger *logging.Factory
}

func (a *filter) Read(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Read")
	defer span.End()

	var activity = "ReadFilter"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND f.id = '%v' `, s.Id)
	}
	cte := ``
	query := `
		SELECT
			f.id, f.user_id, f."name", f.updated_at, f.soft_delete
			,JSON_AGG(JSONB_BUILD_OBJECT(
				'id', ft.tag_id, 'user_id', ft.user_id,  'name', t."name"
			)) tags
		FROM apps.filters f
			LEFT JOIN apps.filter_tags ft 
				ON ft.filter_id = f.id
				AND ft.user_id = f.user_id
			LEFT JOIN apps.tags t 
				ON t.id = ft.tag_id
				AND t.user_id = ft.user_id
		WHERE f.user_id = '` + s.UserId + `' ` + idFilter + `
			AND (f.soft_delete = false OR f.soft_delete IS NULL)
		GROUP BY 1, 2, 3
	`

	countq := cte + fmt.Sprintf(`SELECT COUNT(*) row_count FROM (%v)`, query)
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

func (a *filter) ReadSummary(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("filter-summary-repository").Start(ctx, "FilterSummaryRepository Read")
	defer span.End()

	var activity = "ReadFilterSummary"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND f.id = '%v' `, s.Id)
	}
	cte := ``
	query := `
		SELECT
			f.id, f.user_id, f."name"
			,SUM(CASE WHEN i.id IS NOT NULL THEN 1 ELSE 0 END) count
		FROM apps.filters f
			LEFT JOIN apps.filter_tags ft 
				ON ft.filter_id = f.id
				AND ft.user_id = f.user_id
			LEFT JOIN apps.item_tags it 
				ON it.tag_id = ft.tag_id
				AND it.user_id = ft.user_id
			LEFT JOIN apps.items i
				ON i.id = it.item_id
				AND i.user_id = it.user_id
		WHERE f.user_id = '` + s.UserId + `' ` + idFilter + `
			AND (f.soft_delete = false OR f.soft_delete IS NULL)
		GROUP BY 1, 2, 3
		`

	countq := cte + fmt.Sprintf(`SELECT COUNT(*) row_count FROM (%v)`, query)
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

func (a *filter) Upsert(ctx context.Context, m *[]*model.Filter) (interface{}, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Upsert")
	defer span.End()

	var activity = "FilterUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	col := []string{"id", "user_id", "name", "tags", "soft_delete", "updated_by", "updated_at"}
	values := a.db.NewValues(m).Column(col...)

	query := `
    WITH raw_data(
				"id", "user_id", "name", "tags", "soft_delete", "updated_by", "updated_at"
			) AS ( ? )
		,pre_unnest_data AS (
      SELECT
        "id", user_id, "name", "soft_delete", tagsb, updated_by, updated_at
      FROM raw_data
        LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(tags::JSONB) AS tagsb ON TRUE
    )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", "soft_delete", tagsb, tagsb::JSONB->>'Id' tag_id
				,updated_by, updated_at
      FROM pre_unnest_data
    )
    ,core_upsert AS (
      INSERT INTO apps.filters ("id", user_id, name, soft_delete, updated_by, updated_at)
      SELECT DISTINCT "id", user_id, name, soft_delete, updated_by, updated_at
      FROM raw_data
      ON CONFLICT (id, user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
				soft_delete = EXCLUDED.soft_delete,
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at 
			WHERE (
				apps.filters."name" IS DISTINCT FROM EXCLUDED."name" OR 
				apps.filters.soft_delete IS DISTINCT FROM EXCLUDED.soft_delete OR 
				apps.filters.updated_by IS DISTINCT FROM EXCLUDED.updated_by OR
				apps.filters.updated_at IS DISTINCT FROM EXCLUDED.updated_at
			)
    )
    ,tag_upsert_inactive AS (
      DELETE FROM apps.filter_tags tgt
      USING unnest_data src
      WHERE tgt.filter_id = src.id
        AND tgt.user_id = src.user_id
        AND tgt.tag_id NOT IN (SELECT tag_id FROM unnest_data)
    )
   ,tag_upsert_active AS (
      INSERT INTO apps.filter_tags (filter_id, user_id, tag_id)
      SELECT DISTINCT i.id filter_id, i.user_id, i.tag_id
      FROM unnest_data i
      ON CONFLICT (filter_id, user_id, tag_id)
      DO NOTHING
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
