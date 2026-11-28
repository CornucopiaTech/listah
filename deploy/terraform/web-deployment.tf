
resource "kubernetes_manifest" "web_deployment" {
  manifest = {
    "apiVersion" = "apps/v1"
    "kind"       = "Deployment"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-deployment"
      "namespace" = local.tags.env
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "replicas" = local.replicas
      "selector" = {
        "matchLabels" = {
          "app"    = "${local.tags.app_name}"
          "env"    = "${local.tags.env}"
          "target" = "web"
          "tier"   = "frontend"
        }
      }
      "template" = {
        "metadata" = {
          "labels" = {
            "app"    = "${local.tags.app_name}"
            "env"    = "${local.tags.env}"
            "target" = "web"
            "tier"   = "frontend"
          }
        }
        "spec" = {
          "containers" = [
            {
              "name"  = "${local.tags.app_name}-web-container"
              "image" = local.image_url.web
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
                    "name" = "${local.tags.app_name}-web-configmap"
                  }
                }
              ]
              "env" = [
                {
                  "name"  = "DEBUG"
                  "value" = "False"
                },
                {
                  "name" = "AUTH_KEY"
                  "valueFrom" = {
                    "secretKeyRef" = {
                      # "name" = "${local.tags.app_name}-web-auth"
                      "name" = kubernetes_manifest.web_secrets.manifest.metadata.name
                      "key"  = "web_auth_key"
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
