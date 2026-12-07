resource "kubernetes_manifest" "listeners" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "ListenerSet"
    metadata = {
      name      = "${local.tags.app_name}-gateway-listeners"
      namespace = "${local.tags.env}"
    }
    spec = {
      parentRef = {
        name      = local.k8_gateway.name
        namespace = local.tags.root_name
        kind      = "Gateway"
        group     = "gateway.networking.k8s.io"
      }
      listeners = [
        # ================== API
        # API TLS 1
        {
          name     = "${local.tags.app_name}-api-${local.tags.env}-tls"
          hostname = local.app_routes.api
          port     = local.ports.tls
          protocol = "TLS"
          tls = {
            mode = "Terminate"
            certificateRefs = [
              {
                kind  = "Secret"
                group = ""
                name  = kubernetes_manifest.api_cert.manifest.spec.secretName
              }
            ]
          }
          allowedRoutes = {
            namespaces = {
              from = "Selector"
              selector = {
                matchLabels = {
                  shared-gateway-access = "true"
                }
              }
            }
          }
        },
        # API HTTP 1
        {
          name     = "${local.tags.app_name}-api-${local.tags.env}-http"
          hostname = local.app_routes.api
          port     = local.ports.http
          protocol = "HTTP"
          allowedRoutes = {
            namespaces = {
              from = "Selector"
              selector = {
                matchLabels = {
                  shared-gateway-access = "true"
                }
              }
            }
          }
        },
        # ================== WEB
        # Web TLS 1
        {
          name     = "${local.tags.app_name}-web-${local.tags.env}-tls"
          hostname = local.app_routes.web
          port     = local.ports.tls
          protocol = "TLS"
          tls = {
            mode = "Terminate"
            certificateRefs = [
              {
                kind  = "Secret"
                group = ""
                name  = kubernetes_manifest.web_cert.manifest.spec.secretName
              }
            ]
          }
          allowedRoutes = {
            namespaces = {
              from = "Selector"
              selector = {
                matchLabels = {
                  shared-gateway-access = "true"
                }
              }
            }
          }
        },
        # Web HTTP 1
        {
          name     = "${local.tags.app_name}-web-${local.tags.env}-http"
          hostname = local.app_routes.web
          port     = local.ports.http
          protocol = "HTTP"
          allowedRoutes = {
            namespaces = {
              from = "Selector"
              selector = {
                matchLabels = {
                  shared-gateway-access = "true"
                }
              }
            }
          }
        },
      ]
    }
  }
}
