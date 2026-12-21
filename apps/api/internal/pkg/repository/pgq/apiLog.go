package pgq

import (
	"context"
	"cornucopia/listah/internal/pkg/logging"
	model "cornucopia/listah/internal/pkg/model/v1"
	"database/sql"
	"encoding/json"

	"log"

	"github.com/pkg/errors"
	"go.opentelemetry.io/otel"
)

type ApiLog interface {
	InsertLog(ctx context.Context, m []model.ApiLog) error
	InsertError(ctx context.Context, m []model.ErrorLog) error
}

type apilog struct {
	db        *sql.DB
	logger    *logging.Factory
	reqInsert *sql.Stmt
	errInsert *sql.Stmt
}

func prepApi(db *sql.DB, logger *logging.Factory) *apilog {
	ri, err := db.Prepare(`
		INSERT INTO instrumentation.logs (
			id, request_source, method, trace_id,
			span_id, request, request_time
		)
		VALUES ( $1, $2, $3, $4, $5, $6::JSONB, $7 )
	`)
	if err != nil {
		log.Printf("unable to prepare request log insert statement")
		log.Fatal(errors.Cause(err))
	}

	ei, err := db.Prepare(`
		INSERT INTO instrumentation.errors (
			id, request_source, method, trace_id,
			span_id, request, code, error, response_time
		)
		VALUES ( $1, $2, $3, $4, $5, $6::JSONB, $7, $8, $9 )
	`)
	if err != nil {
		log.Printf("unable to prepare request error insert statement")
		log.Fatal(errors.Cause(err))
	}

	a := &apilog{
		db: db, logger: logger,
		reqInsert: ri,
		errInsert: ei,
	}
	return a
}

func (a *apilog) InsertLog(ctx context.Context, m []model.ApiLog) error {
	ctx, span := otel.Tracer("apilog-repository").Start(ctx, "ApiLogRepository Insert")
	defer span.End()
	var activity = "ApiLogInsert"

	for _, v := range m {

		jb, err := json.Marshal(v.Request)
		if err != nil {
			a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		}

		if _, err := a.reqInsert.ExecContext(
			ctx, v.Id, v.RequestSource, v.Method, v.TraceId, v.SpanId,
			jb, v.RequestTime,
		); err != nil {
			a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
			return err
		}
	}

	return nil
}

func (a *apilog) InsertError(ctx context.Context, m []model.ErrorLog) error {
	ctx, span := otel.Tracer("apilog-repository").Start(ctx, "ApiLogRepository Insert")
	defer span.End()
	var activity = "ApiLogInsert"

	for _, v := range m {
		jb, err := json.Marshal(v.Request)
		if err != nil {
			a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
		}

		if _, err := a.errInsert.ExecContext(
			ctx, v.Id, v.RequestSource, v.Method, v.TraceId, v.SpanId,
			jb, v.Code, v.Error, v.ResponseTime,
		); err != nil {
			a.logger.LogError(ctx, svcName, activity, "Error occurred", errors.Cause(err).Error())
			return err
		}
	}

	return nil
}
