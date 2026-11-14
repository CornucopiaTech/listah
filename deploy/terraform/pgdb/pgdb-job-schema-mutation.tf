
resource "kubernetes_manifest" "pgdb_schema_mutation" {
  manifest = {
    apiVersion = "batch/v1"
    kind       = "Job"
    metadata = {
      name      = "${var.app_name}-pgdb-db-schema-mutation"
      namespace = var.env
      labels = {
        app    = "${var.app_name}"
        env    = "${var.env}"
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
              name  = "${var.app_name}-pgdb-db-schema-mutation"
              image = var.image_url
              env = [
                {
                  name = "LIQUIBASE_COMMAND_USERNAME"
                  valueFrom = {
                    secretKeyRef = {
                      name = "${kubernetes_manifest.pgdb_admin_role_secrets.manifest.spec.target.name}"
                      key  = "username"
                    }
                  }
                },
                {
                  name = "LIQUIBASE_COMMAND_PASSWORD"
                  valueFrom = {
                    secretKeyRef = {
                      name = "${kubernetes_manifest.pgdb_admin_role_secrets.manifest.spec.target.name}"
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
                  value = "app"
                },
                {
                  name  = "DATABASE_PORT"
                  value = "5432"
                },
                {
                  name  = "DATABASE_HOST"
                  value = "${kubernetes_manifest.pgdb_cluster.manifest.metadata.name}-rw.${var.env}.svc.cluster.local"
                  # value = "${var.app_name}-pgdb-cluster-rw.${var.env}.svc.cluster.local"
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
  # wait_for_completion = "true"
  depends_on = [
    kubernetes_manifest.pgdb_cluster,
    kubernetes_manifest.pgdb_admin_role_secrets
  ]
}
