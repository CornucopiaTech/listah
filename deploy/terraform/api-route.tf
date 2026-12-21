# TLSRoutes Donot accept backend filters.
resource "kubernetes_manifest" "api_encrypt_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "TLSRoute"
    metadata = {
      name      = "${local.tags.app_name}-api-encrypt"
      namespace = local.tags.env
      labels = {
        app = "${local.tags.app_name}"
        env = "${local.tags.env}"
      }
    }
    spec = {
      parentRefs = [
        {
          name        = kubernetes_manifest.listeners.manifest.metadata.name
          namespace   = kubernetes_manifest.listeners.manifest.metadata.namespace
          kind        = "ListenerSet"
          group       = "gateway.networking.k8s.io"
          sectionName = "${local.tags.app_name}-api-${local.tags.env}-tls"
        }
      ]
      hostnames = [local.app_routes.api]
      rules = [
        {
          backendRefs = [
            {
              name = "${local.tags.app_name}-api"
              port = local.ports.http
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "api_unencrypt_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "HTTPRoute"
    metadata = {
      name      = "${local.tags.app_name}-api-unencrypt"
      namespace = local.tags.env
      labels = {
        app = "${local.tags.app_name}"
        env = "${local.tags.env}"
      }
    }
    spec = {
      parentRefs = [
        {
          name        = kubernetes_manifest.listeners.manifest.metadata.name
          namespace   = kubernetes_manifest.listeners.manifest.metadata.namespace
          kind        = "ListenerSet"
          group       = "gateway.networking.k8s.io"
          sectionName = "${local.tags.app_name}-api-${local.tags.env}-http"
        }
      ]
      hostnames = [local.app_routes.api]
      rules = [
        {
          filters = [
            {
              type = "RequestRedirect"
              requestRedirect = {
                scheme     = "https"
                statusCode = "301"
              }
            }
          ]
        }
      ]
    }
  }
}
