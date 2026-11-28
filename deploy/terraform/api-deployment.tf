
resource "kubernetes_manifest" "api_deployment" {
  manifest = {
    "apiVersion" = "apps/v1"
    "kind"       = "Deployment"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-deployment"
      "namespace" = local.tags.env
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "api"
        "tier"   = "backend"
      }
    }
    "spec" = {
      "replicas" = local.replicas
      "selector" = {
        "matchLabels" = {
          "app"    = "${local.tags.app_name}"
          "env"    = "${local.tags.env}"
          "target" = "api"
          "tier"   = "backend"
        }
      }
      "template" = {
        "metadata" = {
          "labels" = {
            "app"    = "${local.tags.app_name}"
            "env"    = "${local.tags.env}"
            "target" = "api"
            "tier"   = "backend"
          }
        }
        "spec" = {
          "containers" = [
            {
              "name"  = "${local.tags.app_name}-api-container"
              "image" = local.image_url.api
              "ports" = [
                {
                  "name"          = "http"
                  "containerPort" = local.ports.http
                },
                {
                  "name"          = "https"
                  "containerPort" = local.ports.tls
                }
              ]
              "volumeMounts" = [
                {
                  "name"      = "tls"
                  "mountPath" = "/etc/tls"
                  "readOnly"  = "true"
                }
              ]
              "envFrom" = [
                {
                  "configMapRef" = {
                    "name" = "${local.tags.app_name}-api-configmap"
                  }
                }
              ]
              "env" = [
                {
                  "name"  = "TLS_CERT"
                  "value" = "/etc/tls/tls.crt"
                },
                {
                  "name"  = "TLS_KEY"
                  "value" = "/etc/tls/tls.key"
                },
                {
                  "name" = "DATABASE_USER"
                  "valueFrom" = {
                    "secretKeyRef" = {
                      # name = kubernetes_manifest.pgdb_secrets.manifest.metadata.name
                      name  = local.k8_db_secrets
                      "key" = "username"
                    }
                  }
                },
                {
                  "name" = "DATABASE_PASSWORD"
                  "valueFrom" = {
                    "secretKeyRef" = {
                      # name = kubernetes_manifest.pgdb_secrets.manifest.metadata.name
                      name  = local.k8_db_secrets
                      "key" = "password"
                    }
                  }
                },
                {
                  "name" = "AUTH_KEY"
                  "valueFrom" = {
                    "secretKeyRef" = {
                      "name" = kubernetes_manifest.api_secrets.manifest.spec.target.name
                      "key"  = "api_auth_key"
                    }
                  }
                },
                {
                  "name" = "AUTH_DOMAIN"
                  "valueFrom" = {
                    "secretKeyRef" = {
                      "name" = kubernetes_manifest.api_secrets.manifest.spec.target.name
                      "key"  = "api_auth_domain"
                    }
                  }
                },
              ]
            }
          ]
          "volumes" = [
            {
              "name" = "tls"
              "secret" = {
                "secretName" = kubernetes_manifest.app_cert.manifest.spec.secretName
              }
            }
          ]
        }
      }
    }
  }
}
