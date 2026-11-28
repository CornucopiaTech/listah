
resource "kubernetes_manifest" "pgdb_flex_schema_mutation" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "Job"
    metadata = {
      name      = "${local.tags.app_name}-pgdb-flex-db-schema-mutation"
      namespace = local.tags.env
      labels = {
        app    = "${local.tags.app_name}"
        env    = "${local.tags.env}"
        target = "pgdb"
        tier   = "data"
      }
      annotations = {
        "helm.sh/hook"               = "post-install,post-upgrade"
        "helm.sh/hook-delete-policy" = "before-hook-creation"
      }
    }
    spec = {
      ttlSecondsAfterFinished = "300" # Deletes the job 60 seconds after it finishes
      template = {
        spec = {
          containers = [
            {
              name  = "${local.tags.app_name}-pgdb-db-schema-mutation"
              image = local.image_url.pgdb
              env = [
                {
                  name = "LIQUIBASE_COMMAND_USERNAME"
                  valueFrom = {
                    secretKeyRef = {
                      # name = kubernetes_manifest.pgdb_secrets.manifest.metadata.name
                      name = local.k8_db_secrets
                      key  = "username"
                    }
                  }
                },
                {
                  name = "LIQUIBASE_COMMAND_PASSWORD"
                  valueFrom = {
                    secretKeyRef = {
                      # name = kubernetes_manifest.pgdb_secrets.manifest.metadata.name
                      name = local.k8_db_secrets
                      key  = "password"
                    }
                  }
                },
                {
                  name  = "DATABASE_DIALECT"
                  value = "postgresql"
                },
                {
                  name  = "DATABASE_NAME"
                  value = azurerm_postgresql_flexible_server_database.app_pgdb.name
                },
                {
                  name  = "DATABASE_PORT"
                  value = "5432"
                },
                {
                  name  = "DATABASE_HOST"
                  value = local.pgdb_server.fqdn
                },
                {
                  name  = "LIQUIBASE_COMMAND_URL"
                  value = "jdbc:$(DATABASE_DIALECT)://$(DATABASE_HOST):$(DATABASE_PORT)/$(DATABASE_NAME)"
                }
              ]
            }
          ]
          restartPolicy = "Never"
        }
      }
      backoffLimit = "4"
    }
  }
}
