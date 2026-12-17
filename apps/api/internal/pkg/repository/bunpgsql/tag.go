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

type Tag interface {
	Upsert(ctx context.Context, m *[]*model.Tag) (interface{}, error)
	Read(ctx context.Context, m *[]*model.Tag, s *model.RepoSearch) (int, error)
	ReadSummary(ctx context.Context, m *[]*model.Tag, s *model.RepoSearch) (int, error)
	ReadProperty(ctx context.Context, m *[]model.PropertyTags, s *model.RepoSearch) error
	ReadIdProperty(ctx context.Context, m *[]model.TagProperty, s *model.RepoSearch) error
}

type tag struct {
	db     *bun.DB
	logger *logging.Factory
}

func (a *tag) Read(ctx context.Context, m *[]*model.Tag, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository Read")
	defer span.End()

	var activity = "TagRead"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND t.id = '%v' `, s.Id)
	}
	cte := ``

	query := `
		SELECT t."id", t."user_id", t."name",t.updated_at, t.soft_delete
			,JSON_AGG(DISTINCT tp.prop) props
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t.id = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.soft_delete = false OR t.soft_delete IS NULL)
		GROUP BY t.user_id, t.id
	`

	if s.Text != "" {
		n := ` AND ( t.name LIKE '%` + s.Text + `%' ) `
		query = query + n
	}
	if s.Tags != "" {
		n := ` AND (t.name = ` + s.Tags + ` ) `
		query = query + n
	}

	countq := cte + `
		SELECT COUNT(*) row_count
		FROM (
			` + query + `
		)`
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

func (a *tag) ReadSummary(ctx context.Context, m *[]*model.Tag, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository ReadSummary")
	defer span.End()

	var activity = "TagReadSummary"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND t.id = '%v' `, s.Id)
	}
	cte := ``

	query := `
		SELECT t."id", t."user_id", t."name"
			, SUM(CASE WHEN i.id IS NULL THEN 0 ELSE 1 END) count
		FROM apps.tags t
			LEFT JOIN apps.item_tags it
				ON t.user_id = it.user_id
				AND t.id = it.tag_id
			LEFT JOIN apps.items i
				ON it.user_id = i.user_id
				AND it.item_id = i.id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.soft_delete = false OR t.soft_delete IS NULL)
		GROUP BY t.user_id, t.id, t."name"
	`

	if s.Text != "" {
		n := ` AND ( t.name LIKE '%` + s.Text + `%' ) `
		query = query + n
	}
	if s.Tags != "" {
		n := ` AND (t.name = ` + s.Tags + ` ) `
		query = query + n
	}

	countq := cte + `
		SELECT COUNT(*) row_count
		FROM (
			` + query + `
		)`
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

func (a *tag) ReadProperty(ctx context.Context, m *[]model.PropertyTags, s *model.RepoSearch) error {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository ReadPropertyTags")
	defer span.End()

	var activity = "ReadPropertyTags"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND t.id = '%v' `, s.Id)
	}

	cte := ``
	query := `
		SELECT
			JSONB_BUILD_OBJECT(t.id, JSON_AGG(DISTINCT t.name)) props
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t."id" = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.soft_delete = false OR t.soft_delete IS NULL)
		GROUP BY t.id
	`

	err := a.db.NewRaw(cte+query).Scan(ctx, m)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		return err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil
}

func (a *tag) ReadIdProperty(ctx context.Context, m *[]model.TagProperty, s *model.RepoSearch) error {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository ReadIdProperty")
	defer span.End()

	var activity = "TagReadProperty"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND t.id = '%v' `, s.Id)
	}
	cte := ``

	query := `
		SELECT
			t.id "key",  JSON_AGG(DISTINCT tp.prop) "value"
			--JSONB_BUILD_OBJECT(t.id,
			--	JSONB_BUILD_OBJECT('value', JSON_AGG(DISTINCT tp.prop))
			--) props
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t.id = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.soft_delete = false OR t.soft_delete IS NULL)
		GROUP BY t.id
	`

	err := a.db.NewRaw(cte+query).Scan(ctx, m)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		return err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil
}

func (a *tag) Upsert(ctx context.Context, m *[]*model.Tag) (interface{}, error) {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository Upsert")
	defer span.End()

	var activity = "TagUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	col := []string{"id", "user_id", "name", "props", "soft_delete", "updated_by", "updated_at"}
	values := a.db.NewValues(m).Column(col...)

	query := `
    WITH raw_data(
				"id", "user_id", "name", "props", "soft_delete", "updated_by", "updated_at"
			) AS ( ? )
    ,unnest_data AS (
      SELECT
        "id", user_id, "name", elem_props.prop, soft_delete, updated_by, updated_at
      FROM raw_data r
				LEFT JOIN LATERAL  JSONB_ARRAY_ELEMENTS_TEXT(r.props::JSONB) elem_props(prop) ON TRUE
    )
    ,tag_upsert AS (
      INSERT INTO apps.tags ("id", user_id, name, soft_delete, updated_by, updated_at)
      SELECT DISTINCT "id", user_id, name, soft_delete, updated_by, updated_at
      FROM raw_data
      ON CONFLICT (id, user_id)
      DO UPDATE SET
        "name" = EXCLUDED."name",
				soft_delete = EXCLUDED.soft_delete,
        updated_by = EXCLUDED.updated_by,
        updated_at = EXCLUDED.updated_at
			WHERE (
				apps.tags."name" IS DISTINCT FROM EXCLUDED."name" OR
				apps.tags.soft_delete IS DISTINCT FROM EXCLUDED.soft_delete OR
				apps.tags.updated_by IS DISTINCT FROM EXCLUDED.updated_by OR
				apps.tags.updated_at IS DISTINCT FROM EXCLUDED.updated_at
			)
    )
    ,tag_upsert_inactive AS (
      DELETE FROM apps.tag_props tgt
      USING unnest_data src
      WHERE tgt.user_id = src.user_id
        AND tgt.tag_id = src.id
        AND tgt.prop NOT IN (SELECT prop FROM unnest_data)
    )
   ,tag_upsert_active AS (
      INSERT INTO apps.tag_props(user_id, tag_id, prop)
      SELECT DISTINCT user_id, id tag_id, prop
      FROM unnest_data t
      ON CONFLICT (user_id, tag_id, prop)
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
	a.logger.LogInfo(ctx, svcName, activity, "Item successfully updated")
	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil, nil
}
