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
	Upsert(ctx context.Context, m *[]*model.Filter, c *model.UpsertInfo) (interface{}, error)
}

type filter struct {
	db     *bun.DB
	logger *logging.Factory
}

func (a *filter) ReadWithTagObj(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Read")
	defer span.End()

	var activity = "ReadFilter"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND sf.id = '%v' `, s.Id)
	}
	cte := `
		WITH filts AS (
			SELECT
				sf.*, elem.tag_id, elem_it.item_tag_id
				,jsonb_build_object(
					'id', tg.id, 'user_id', tg.user_id,  'name', tg."name"
					,'props', tg.props, 'soft_delete', tg.soft_delete
				) tag_objs
			FROM apps.filters sf
				LEFT JOIN  LATERAL JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB) AS elem(tag_id) ON TRUE
				JOIN apps.items it LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB) AS elem_it(item_tag_id) ON TRUE
					ON elem.tag_id = elem_it.item_tag_id
					AND it.user_id = sf.user_id
				LEFT JOIN apps.tags tg ON tg.id = elem.tag_id AND tg.user_id = it.user_id
			WHERE sf.user_id = '` + s.UserId + `' ` + idFilter + `
				AND (sf.soft_delete = false OR sf.soft_delete IS NULL)
				AND (it.soft_delete = false OR it.soft_delete IS NULL)
		)
	`
	query := `
		SELECT
			sf.id, sf.user_id, sf."name", sf.tags::VARCHAR tags
			,sf.updated_at, sf.soft_delete
			,json_agg(DISTINCT sf.tag_objs) tag_objs
			,SUM(CASE WHEN item_tag_id IS NOT NULL THEN 1 ELSE 0 END) count
		FROM filts sf
		GROUP BY 1, 2, 3, 4, 5, 6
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

func (a *filter) Read(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Read")
	defer span.End()

	var activity = "ReadFilter"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND sf.id = '%v' `, s.Id)
	}
	cte := ``
	query := `
		SELECT
			sf.id, sf.user_id, sf."name", sf.tags::VARCHAR tags
			,sf.updated_at, sf.soft_delete
		FROM apps.filters sf
		WHERE sf.user_id = '` + s.UserId + `' ` + idFilter + `
			AND (sf.soft_delete = false OR sf.soft_delete IS NULL)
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

func (a *filter) ReadSummaryInefficient(ctx context.Context, m *[]*model.Filter, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Read")
	defer span.End()

	var activity = "ReadFilterSummary"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND sf.id = '%v' `, s.Id)
	}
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
			sf.id, sf.user_id
			,SUM(CASE WHEN it.id IS NULL THEN 0 ELSE 1 END) count
		FROM filters sf
			LEFT JOIN items it ON EXISTS (
				SELECT 1
				FROM JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB) AS sf_tags
				JOIN JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB) AS it_tags
				ON sf_tags::JSONB->>'id' = it_tags::JSONB->>'id'
			)
		GROUP BY 1, 2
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
		idFilter = fmt.Sprintf(` AND sf.id = '%v' `, s.Id)
	}
	cte := `
			WITH filts AS (
				SELECT
					sf.*, elem.tag_id, elem_it.item_tag_id
				FROM apps.filters sf
					LEFT JOIN  LATERAL JSONB_ARRAY_ELEMENTS_TEXT(sf.tags::JSONB) AS elem(tag_id) ON TRUE
					JOIN apps.items it LEFT JOIN LATERAL JSONB_ARRAY_ELEMENTS_TEXT(it.tags::JSONB) AS elem_it(item_tag_id) ON TRUE
						ON elem.tag_id = elem_it.item_tag_id
						AND it.user_id = sf.user_id
				WHERE sf.user_id = '` + s.UserId + `' ` + idFilter + `
					AND (sf.soft_delete = false OR sf.soft_delete IS NULL)
					AND (it.soft_delete = false OR it.soft_delete IS NULL)
			)
		`
	query := `
			SELECT
				sf.id, sf.user_id, sf.name
				,SUM(CASE WHEN item_tag_id IS NOT NULL THEN 1 ELSE 0 END) count
			FROM filts sf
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

func (a *filter) Upsert(ctx context.Context, m *[]*model.Filter, c *model.UpsertInfo) (interface{}, error) {
	ctx, span := otel.Tracer("filter-repository").Start(ctx, "FilterRepository Upsert")
	defer span.End()

	var activity = "FilterUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var conflict string
	if len(c.Resolve) == 0 {
		conflict = fmt.Sprintf("CONFLICT(%v) DO NOTHING",
			strings.Join(c.Conflict, ", "))
	} else {
		conflict = fmt.Sprintf("CONFLICT(%v) DO UPDATE",
			strings.Join(c.Conflict, ", "))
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

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil, nil
}
