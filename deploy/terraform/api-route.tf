# TLSRoutes Donot accept backend filters.
resource "kubernetes_manifest" "api_tls_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "TLSRoute"
    metadata = {
      name      = "${local.tags.app_name}-api-tls"
      namespace = local.tags.env
      labels = {
        app = "${local.tags.app_name}"
        env = "${local.tags.env}"
      }
    }
    spec = {
      parentRefs = [
        # {
        #   name        = local.k8_gateway.name
        #   namespace   = local.tags.root_name
        #   sectionName = "tls"
        # }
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
              port = local.ports.tls
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "api_http_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "HTTPRoute"
    metadata = {
      name      = "${local.tags.app_name}-api-http"
      namespace = local.tags.env
      labels = {
        app = "${local.tags.app_name}"
        env = "${local.tags.env}"
      }
    }
    spec = {
      parentRefs = [
        # {
        #   name        = local.k8_gateway.name
        #   namespace   = local.tags.root_name
        #   sectionName = "http"
        # }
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
