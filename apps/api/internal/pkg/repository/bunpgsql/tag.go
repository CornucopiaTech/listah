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
	Upsert(ctx context.Context, m *[]*model.Tag, c *model.UpsertInfo) (interface{}, error)
	Read(ctx context.Context, m *[]*model.Tag, s *model.RepoSearch) (int, error)
	ReadProperty(ctx context.Context, m *[]model.TagPropertyMapModel, s *model.RepoSearch) (int, error)
	ReadIdProperty(ctx context.Context, m *[]model.TagPropertyMapModel, s *model.RepoSearch) error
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
		SELECT t."id", t."user_id", t."name",t.updated_at, t.is_active
			,JSON_AGG(DISTINCT tp.prop) props
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t.id = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.is_active = true OR t.is_active IS NULL)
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

func (a *tag) ReadProperty(ctx context.Context, m *[]model.TagPropertyMapModel, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository ReadProperty")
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
			JSONB_BUILD_OBJECT(tp.prop , JSON_AGG(DISTINCT t.name)) props 
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t.id = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.is_active = true OR t.is_active IS NULL)
	`

	countq := cte + `
		SELECT COUNT(*) row_count
		FROM (` + query + `)`
	recCnt := []*model.RowCount{}
	err := a.db.NewRaw(countq).Scan(ctx, &recCnt)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred while getting total population", errors.Cause(err).Error())
		return 0, err
	}

	err = a.db.NewRaw(cte+query).Scan(ctx, m)
	if err != nil {
		a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		return 0, err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return recCnt[0].RowCount, nil
}

func (a *tag) ReadIdProperty(ctx context.Context, m *[]model.TagPropertyMapModel, s *model.RepoSearch) error {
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
			JSONB_BUILD_OBJECT(t.id, JSON_AGG(DISTINCT tp.prop)) props
		FROM apps.tags t
			LEFT JOIN apps.tag_props tp
				ON t.user_id = tp.user_id
				AND t.id = tp.tag_id
		WHERE t.user_id::VARCHAR = '` + s.UserId + `' ` + idFilter + `
			AND (t.is_active = true OR t.is_active IS NULL)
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

func (a *tag) Upsert(ctx context.Context, m *[]*model.Tag, c *model.UpsertInfo) (interface{}, error) {
	ctx, span := otel.Tracer("tag-repository").Start(ctx, "TagRepository Upsert")
	defer span.End()

	var activity = "TagUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var conflict string
	if len(c.Resolve) == 0 {
		conflict = fmt.Sprintf("CONFLICT(%v) DO NOTHING", strings.Join(c.Conflict, ", "))
	} else {
		conflict = fmt.Sprintf("CONFLICT(%v) DO UPDATE", strings.Join(c.Conflict, ", "))
	}

	q := a.db.NewInsert().Model(m).Ignore().On(conflict)
	for _, v := range c.Resolve {
		r := fmt.Sprintf("%v = Excluded.%v", v, v)
		q = q.Set(r)
	}

	_, err := q.Exec(ctx)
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
