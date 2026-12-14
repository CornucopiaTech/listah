package bunpgsql

import (
	"cornucopia/listah/internal/pkg/config"
	"cornucopia/listah/internal/pkg/logging"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/pkg/errors"
	"github.com/uptrace/bun"
	"github.com/uptrace/bun/dialect/pgdialect"
	"github.com/uptrace/bun/driver/pgdriver"
	"github.com/uptrace/opentelemetry-go-extra/otelsql"
)

type Repository struct {
	DB     *bun.DB
	ApiLog ApiLog
	Item   Item
	Tag    Tag
	Filter Filter
}

func Init(cfg *config.Config, logger *logging.Factory) *Repository {
	var disableTls bool

	switch strings.ToUpper(cfg.Env) {
	case "LOCAL":
		disableTls = true
	default:
		disableTls = false
	}
	fmt.Printf("DisableTls TLS is: %v\n", disableTls)

	pgconn := pgdriver.NewConnector(
		pgdriver.WithNetwork("tcp"),
		pgdriver.WithAddr(cfg.PgsqlDB.Address),
		pgdriver.WithInsecure(disableTls),
		pgdriver.WithUser(cfg.PgsqlDB.User),
		pgdriver.WithPassword(cfg.PgsqlDB.Password),
		pgdriver.WithDatabase(cfg.PgsqlDB.DatabaseName),
		pgdriver.WithApplicationName(cfg.AppName),
		pgdriver.WithTimeout(10*60*time.Second),
		pgdriver.WithDialTimeout(10*60*time.Second),
		pgdriver.WithReadTimeout(10*60*time.Second),
		pgdriver.WithWriteTimeout(10*60*time.Second),
	)

	sqldb := otelsql.OpenDB(pgconn)

	db := bun.NewDB(sqldb, pgdialect.New())

	if err := db.Ping(); err != nil {
		log.Printf("unable to ping database.")
		log.Fatal(errors.Cause(err))
	}

	return &Repository{
		DB:     db,
		ApiLog: &apilog{db: db, logger: logger},
		Item:   &item{db: db, logger: logger},
		Tag:    &tag{db: db, logger: logger},
		Filter: &filter{db: db, logger: logger},
	}

}
