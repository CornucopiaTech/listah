
resource "kubernetes_config_map_v1" "api_config_map" {
  metadata {
    name      = "${local.tags.app_name}-api"
    namespace = local.tags.env
    labels = {
      app    = local.tags.app_name
      env    = local.tags.env
      target = "api"
      tier   = "backend"
    }
  }

  data = {
    LOG_LEVEL                   = "INFO"
    ENV                         = local.tags.env
    PORT                        = local.ports.tls
    ENCRYPTED_PORT              = local.ports.tls
    UNENCRYPTED_PORT            = local.ports.http
    APP_PORT                    = local.ports.tls
    APP_NAME                    = local.tags.app_name
    ALLOWED_ORIGINS             = "1,2"
    DATABASE_DB                 = azurerm_postgresql_flexible_server_database.app_pgdb.name
    DATABASE_HOST               = local.pgdb_server.fqdn
    DATABASE_PORT               = "5432"
    DATABASE_USE_TLS            = "false"
    OTEL_EXPORTER_OTLP_ENDPOINT = "DEBUG"
    OLTP_EXPORTER_TYPE          = "otlp"
    METRIC_FREQ_SEC             = local.tags.env == "dev" ? "60" : "300"
    TRACE_FREQ_SEC              = local.tags.env == "dev" ? "1" : "60"
  }
}
