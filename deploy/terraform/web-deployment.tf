

resource "kubernetes_deployment_v1" "web_deployment" {
  metadata {
    name      = "${local.tags.app_name}-web"
    namespace = local.tags.env
    labels = {
      app    = "${local.tags.app_name}"
      env    = "${local.tags.env}"
      target = "web"
      tier   = "frontend"
    }
  }
  spec {
    replicas = local.replicas
    selector {
      match_labels = {
        app    = local.tags.app_name
        env    = local.tags.env
        target = "web"
        tier   = "frontend"
      }
    }
    template {
      metadata {
        labels = {
          app    = "${local.tags.app_name}"
          env    = "${local.tags.env}"
          target = "web"
          tier   = "frontend"
        }
      }
      spec {
        container {
          name  = "${local.tags.app_name}-web"
          image = local.image_url.web
          port {
            name           = "http"
            container_port = local.ports.http
          }
          port {
            name           = "https"
            container_port = local.ports.tls
          }
          volume_mount {
            name       = "tls"
            mount_path = "/etc/tls"
            read_only  = "true"
          }
          env_from {
            config_map_ref {
              name = "${local.tags.app_name}-web"
            }
          }
          env {
            name  = "DEBUG"
            value = "False"
          }
          env {
            name = "AUTH_KEY"
            value_from {
              secret_key_ref {
                name = kubernetes_manifest.web_secrets.manifest.metadata.name
                key  = "web_auth_key"
              }
            }
          }
          env {
            name  = "WEB_PROXY_LOCATION"
            value = "/api/"
          }
          env {
            name = "WEB_PROXY_PASS_URL"
            # value = "https://${local.app_routes.api}/"
            value = "http://${kubernetes_service_v1.api_svc.metadata[0].name}.${kubernetes_service_v1.api_svc.metadata[0].namespace}.svc.cluster.local:${local.ports.http}/"
          }
        }

        volume {
          name = "tls"
          secret {
            secret_name = kubernetes_manifest.web_cert.manifest.spec.secretName
          }
        }
      }
    }
  }
}

# resource "kubernetes_manifest" "web_deployment" {
#   manifest = {
#     apiVersion = "apps/v1"
#     kind      = "Deployment"
#     metadata = {
#       name      = "${local.tags.app_name}-web-deployment"
#       namespace = local.tags.env
#       labels = {
#         "app"    = "${local.tags.app_name}"
#         "env"    = "${local.tags.env}"
#         "target" = "web"
#         "tier"   = "frontend"
#       }
#     }
#     spec = {
#       "replicas" = local.replicas
#       "selector" = {
#         "matchLabels" = {
#           "app"    = "${local.tags.app_name}"
#           "env"    = "${local.tags.env}"
#           "target" = "web"
#           "tier"   = "frontend"
#         }
#       }
#       "template" = {
#         metadata = {
#           labels = {
#             "app"    = "${local.tags.app_name}"
#             "env"    = "${local.tags.env}"
#             "target" = "web"
#             "tier"   = "frontend"
#           }
#         }
#         spec = {
#           "containers" = [
#             {
#               "name"  = "${local.tags.app_name}-web-container"
#               "image" = local.image_url.web
#               "ports" = [
#                 {
#                   "name"          = "http"
#                   "containerPort" = local.ports.http
#                 },
#                 {
#                   "name"          = "https"
#                   "containerPort" = local.ports.tls
#                 }
#               ]
#               "volumeMounts" = [
#                 {
#                   name      = "tls"
#                   "mountPath" = "/etc/tls"
#                   "readOnly"  = "true"
#                 }
#               ]
#               "envFrom" = [
#                 {
#                   "configMapRef" = {
#                     "name" = "${local.tags.app_name}-web"
#                   }
#                 }
#               ]
#               env = [
#                 {
#                   "name"  = "DEBUG"
#                   value = "False"
#                 },
#                 {
#                   "name" = "AUTH_KEY"
#                   "valueFrom" = {
#                     "secretKeyRef" = {
#                       # "name" = "${local.tags.app_name}-web-auth"
#                       "name" = kubernetes_manifest.web_secrets.manifest.metadata.name
#                       "key"  = "web_auth_key"
#                     }
#                   }
#                 },
#               ]
#             }
#           ]
#           "volumes" = [
#             {
#               "name" = "tls"
#               "secret" = {
#                 "secretName" = kubernetes_manifest.app_cert.manifest.spec.secretName
#               }
#             }
#           ]
#         }
#       }
#     }
#   }
# }
