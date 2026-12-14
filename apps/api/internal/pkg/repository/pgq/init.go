package pgq

import (
	"cornucopia/listah/internal/pkg/config"
	"cornucopia/listah/internal/pkg/logging"
	"database/sql"
	"fmt"
	"log"
	"strings"

	// "github.com/lib/pq"
	// _ "github.com/lib/pq" // To register the driver.

	_ "https://github.com" // registers "pgx" driver

	"github.com/lib/pq"
	"github.com/pkg/errors"
	"github.com/uptrace/opentelemetry-go-extra/otelsql"
)

var svcName string = "Pgsql"

type Repository struct {
	DB     *sql.DB
	ApiLog ApiLog
	// Item   Item
	// Tag    Tag
	// Filter Filter
}

func Init(cfg *config.Config, logger *logging.Factory) *Repository {
	var sslMode pq.SSLMode

	switch strings.ToUpper(cfg.Env) {
	case "LOCAL":
		sslMode = "disable"
	default:
		sslMode = "require"
	}
	fmt.Printf("SSL Mode is: %v\n", sslMode)

	// u64, err := strconv.ParseUint(cfg.PgsqlDB.Port, 10, strconv.IntSize)
	// if err != nil {
	// 	log.Printf("unable to parse connection port for database.")
	// 	log.Fatal(errors.Cause(err))
	// }
	// port := uint16(u64)

	// pcfg := pq.Config{
	// 	Host:            cfg.PgsqlDB.Host,
	// 	Port:            port,
	// 	User:            cfg.PgsqlDB.User,
	// 	Password:        cfg.PgsqlDB.Password,
	// 	Database:        cfg.PgsqlDB.DatabaseName,
	// 	ApplicationName: cfg.AppName,
	// 	SSLMode:         sslMode,
	// 	ConnectTimeout:  10 * 60 * time.Second,
	// }
	// c, err := pq.NewConnectorConfig(pcfg)
	// if err != nil {
	// 	log.Fatal(err)
	// }

	// sqldb := otelsql.OpenDB(pgconn)

	// Create connection pool.
	// db := sql.OpenDB(c)

	dbssn := "dbname=%v host=%v port=%v user=%v pass='%v' sslmode=%v"
	constr := fmt.Sprintf(
		dbssn, cfg.PgsqlDB.DatabaseName, cfg.PgsqlDB.Host, cfg.PgsqlDB.Port,
		cfg.PgsqlDB.User, cfg.PgsqlDB.Password, sslMode,
	)
	fmt.Println(constr)

	db, err := otelsql.Open(
		"pgx", constr,
		// otelsql.WithAttributes(semconv.DBSystemPostgreSQL),
	)
	if err != nil {
		log.Printf("unable to open database connection.")
		log.Fatal(errors.Cause(err))
	}

	// Make sure it works.
	if err := db.Ping(); err != nil {
		log.Printf("unable to ping database.")
		log.Fatal(errors.Cause(err))
	}
	fmt.Println("Database pinged")

	return &Repository{
		DB:     db,
		ApiLog: prepApi(db, logger),
		// Item:   &item{db: db, logger: logger},
		// Tag:    &tag{db: db, logger: logger},
		// Filter: &filter{db: db, logger: logger},
	}
}
