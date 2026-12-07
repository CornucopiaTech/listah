package config

import (
	"fmt"
	"log"
	"net"
	"os"
	"path/filepath"
	"strconv"
)

type appNetworkConfig struct {
	UnencryptedAddress string
	EncryptedAddress   string
	AllowedOrigins     string
	TlsKey             string
	TlsCert            string
}

type pgsqlDBConfig struct {
	Host         string
	DatabaseName string
	Port         string
	User         string
	Password     string
	Address      string
}

type redisCacheConfig struct {
	Host          string
	DatabaseName  string
	Port          string
	User          string
	Password      string
	Address       string
	ConnectionUrl string
	Ttl           string
}

type instrumentationConfig struct {
	OtelExporterEndpoint string
	TraceFreqSec         int
	MetricFreqSec        int
	OltpExporterType     string
}

type Config struct {
	AppName         string
	AuthKey         string
	AuthDomain      string
	Env             string
	ProjectRoot     string
	Api             *appNetworkConfig
	PgsqlDB         *pgsqlDBConfig
	RedisCache      *redisCacheConfig
	Instrumentation *instrumentationConfig
}

func Init() (*Config, error) {
	var appName string
	mustMapEnv(&appName, "APP_NAME")
	var authKey string
	mustMapEnv(&authKey, "AUTH_KEY")
	var authDomain string
	mustMapEnv(&authDomain, "AUTH_DOMAIN")

	a := loadApi()
	d := loadPgsqlDatabase()
	// r := loadRedisCache()
	t := loadInstrumentation()

	return &Config{
		AppName:     fmt.Sprintf("%s-api", appName),
		AuthKey:     authKey,
		AuthDomain:  authDomain,
		Env:         loadEnv(),
		ProjectRoot: loadProjectRoot(),
		Api:         a,
		PgsqlDB:     d,
		// RedisCache: r,
		Instrumentation: t,
	}, nil

}

func mustMapEnv(target *string, envKey string) {
	v := os.Getenv(envKey)
	if v == "" {
		panic(fmt.Sprintf("environment variable %q not set", envKey))
	}
	*target = v
}

func loadEnv() string {
	var env string
	if os.Getenv("ENV") != "" {
		env = os.Getenv("ENV")
	} else {
		env = "PROD"
	}
	return env
}

func loadProjectRoot() string {
	fileAbsPath, err := filepath.Abs("./")
	if err != nil {
		log.Fatalf("could not load project root")
	}
	return fileAbsPath
}

func loadApi() *appNetworkConfig {
	var up string
	mustMapEnv(&up, "UNENCRYPTED_PORT")

	var ep string
	mustMapEnv(&ep, "ENCRYPTED_PORT")

	var ao string
	mustMapEnv(&ao, "ALLOWED_ORIGINS")

	var kp string
	mustMapEnv(&kp, "TLS_KEY")

	var cp string
	mustMapEnv(&cp, "TLS_CERT")

	return &appNetworkConfig{
		UnencryptedAddress: net.JoinHostPort("0.0.0.0", up),
		EncryptedAddress:   net.JoinHostPort("0.0.0.0", ep),
		AllowedOrigins:     ao,
		TlsKey:             kp,
		TlsCert:            cp,
	}
}

func loadPgsqlDatabase() *pgsqlDBConfig {
	// Get database host in environmental variables
	var dh string
	mustMapEnv(&dh, "DATABASE_HOST")

	// ToDo: Change the environment variables in the build engine to account for this change.
	// Get database port in environmental variables
	var dp string
	mustMapEnv(&dp, "DATABASE_PORT")

	// Get database name in environmental variables
	var dn string
	mustMapEnv(&dn, "DATABASE_DB")

	var usr string
	mustMapEnv(&usr, "DATABASE_USER")

	// Get database password in environmental variables
	var pwd string
	mustMapEnv(&pwd, "DATABASE_PASSWORD")

	return &pgsqlDBConfig{
		Host:         dh,
		Port:         dp,
		User:         usr,
		Password:     pwd,
		DatabaseName: dn,
		Address:      net.JoinHostPort(dh, dp),
	}
}

func loadRedisCache() *redisCacheConfig {
	// Get database host in environmental variables
	var dh string
	mustMapEnv(&dh, "CACHE_HOST")

	// Get database port in environmental variables
	var dp string
	mustMapEnv(&dp, "CACHE_PORT")

	// Get database name in environmental variables
	var dn string
	mustMapEnv(&dn, "CACHE_DB")

	var usr string
	mustMapEnv(&usr, "CACHE_USER")

	// Get database password in environmental variables
	var pwd string
	mustMapEnv(&pwd, "CACHE_PASSWORD")

	// Get database password in environmental variables
	var cn string
	mustMapEnv(&cn, "CACHE_CONNECTION_URL")

	return &redisCacheConfig{
		Host:          dh,
		Port:          dp,
		User:          usr,
		Password:      pwd,
		DatabaseName:  dn,
		Address:       net.JoinHostPort(dh, dp),
		ConnectionUrl: cn,
	}
}

func loadInstrumentation() *instrumentationConfig {
	var otel_n string
	mustMapEnv(&otel_n, "OTEL_EXPORTER_OTLP_ENDPOINT")

	var ot string
	mustMapEnv(&ot, "OLTP_EXPORTER_TYPE")

	var tf_str string
	mustMapEnv(&tf_str, "TRACE_FREQ_SEC")

	tf, err := strconv.Atoi(tf_str)
	if err != nil || tf == 0 {
		log.Fatalf("environment variable: TRACE_FREQ_SEC incorrect")
	}

	var mf_str string
	mustMapEnv(&mf_str, "METRIC_FREQ_SEC")

	mf, err := strconv.Atoi(mf_str)
	if err != nil || mf == 0 {
		log.Fatalf("environment variable: METRIC_FREQ_SEC incorrect")
	}

	return &instrumentationConfig{
		OtelExporterEndpoint: otel_n,
		TraceFreqSec:         tf,
		MetricFreqSec:        mf,
		OltpExporterType:     ot,
	}
}
