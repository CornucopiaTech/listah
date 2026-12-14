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
	Upsert(ctx context.Context, m *[]*model.Item, c *model.UpsertInfo) (interface{}, error)
}

type item struct {
	db     *bun.DB
	logger *logging.Factory
}

func (a *item) ReadPrev(ctx context.Context, m *[]*model.Item, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("item-repository").Start(ctx, "ItemRepository Read")
	defer span.End()

	var activity = "ItemRead"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND it.id = '%v' `, s.Id)
	}
	cte := `
		WITH items AS (
			SELECT
				it.id ,it.user_id ,it.name ,it.note ,it.props
				,it.tags ,it.soft_delete, it.updated_at
				,json_agg(DISTINCT jsonb_build_object(
					'id', tg.id, 'user_id', tg.user_id,  'name', tg."name"
					,'props', tg.props
				)) tag_objs
				,jsonb_agg(DISTINCT prop_arr) prop_objs
				,jsonb_agg(DISTINCT tg."name") tag_names
			FROM apps.items it
				LEFT JOIN LATERAL jsonb_array_elements_text(it.tags::JSONB) AS elem ON TRUE
				LEFT JOIN apps.tags tg
					ON tg.id = elem::JSONB->>'id' AND tg.user_id = it.user_id
				CROSS JOIN LATERAL jsonb_each_text(it.props::JSONB) AS prop_arr
			WHERE it.user_id = '` + s.UserId + `' ` + idFilter + `
				AND (it.soft_delete = false OR it.soft_delete IS NULL)
				AND (reactivate_at IS NULL OR reactivate_at IS NOT NULL AND reactivate_at::DATE <= CURRENT_DATE)
			GROUP BY it.id, it.user_id
		)
	`

	query := `
		SELECT
			id ,user_id ,name ,note ,props ,tags
			,soft_delete ,tag_objs ,prop_objs ,updated_at
		FROM items it
		WHERE 1 = 1
	`

	if s.Text != "" {
		n := `AND (
				it.name LIKE '%` + s.Text + `%' OR
				it.note LIKE '%` + s.Text + `%' OR
				it.props::VARCHAR LIKE '%` + s.Text + `%' OR
				it.tag_names::VARCHAR LIKE '%` + s.Text + `%'
			)
		`
		query = query + n
	}
	if s.Tags != "" {
		n := ` AND it.tags::VARCHAR != 'null'
			AND it.tags::JSONB ?| array[` + s.Tags + `]`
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

func (a *item) Read(ctx context.Context, m *[]*model.Item, s *model.RepoSearch) (int, error) {
	ctx, span := otel.Tracer("item-repository").Start(ctx, "ItemRepository Read")
	defer span.End()

	var activity = "ItemRead"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	var idFilter string
	if s.Id != "" {
		idFilter = fmt.Sprintf(` AND it.id = '%v' `, s.Id)
	}
	cte := `
		WITH items AS (
			SELECT
			it.id ,it.user_id ,it.name ,it.note ,it.props::VARCHAR props
			,it.tags::VARCHAR tags, it.soft_delete, it.updated_at
			,json_agg(DISTINCT jsonb_build_object(
				'id', tg.id, 'user_id', tg.user_id,  'name', tg."name"
				,'props', tg.props
			)) tag_objs
		FROM apps.items it
			LEFT JOIN apps.tags tg ON EXISTS (
				SELECT 1
				FROM jsonb_array_elements_text(it.tags::JSONB) AS elem
				WHERE tg.id = elem::JSONB->>'id' AND tg.user_id = it.user_id
			)
		WHERE it.user_id = '` + s.UserId + `' ` + idFilter + `
			AND (it.soft_delete = false OR it.soft_delete IS NULL)
			AND (reactivate_at IS NULL OR reactivate_at IS NOT NULL AND reactivate_at::DATE <= CURRENT_DATE)
		GROUP BY 1, 2, 3, 4, 5, 6, 7, 8

		)
	`

	query := `
		SELECT
			id ,user_id ,name ,note ,props ,tags
			,soft_delete ,tag_objs ,prop_objs ,updated_at
		FROM items it
		WHERE 1 = 1
	`

	if s.Text != "" {
		n := `AND (
				it.name LIKE '%` + s.Text + `%' OR
				it.note LIKE '%` + s.Text + `%' OR
				it.props::VARCHAR LIKE '%` + s.Text + `%' OR
				it.tag::VARCHAR LIKE '%` + s.Text + `%'
			)
		`
		query = query + n
	}
	if s.Tags != "" {
		n := ` AND it.tags::VARCHAR != 'null'
			AND it.tags::JSONB ?| array[` + s.Tags + `]`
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

func (a *item) Upsert(ctx context.Context, m *[]*model.Item, c *model.UpsertInfo) (interface{}, error) {
	ctx, span := otel.Tracer("item-repository").Start(ctx, "ItemRepository Upsert")
	defer span.End()

	var activity = "ItemUpsert"
	a.logger.LogInfo(ctx, svcName, activity, "Begin "+activity)

	if len(*m) == 0 {
		a.logger.LogInfo(ctx, svcName, activity, "No items to upsert")
		return nil, nil
	}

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
		return nil, err
	}

	a.logger.LogInfo(ctx, svcName, activity, "End "+activity)
	return nil, nil
}
