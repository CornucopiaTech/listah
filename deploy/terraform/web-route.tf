
resource "kubernetes_manifest" "web_tls_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "TLSRoute"
    metadata = {
      name      = "${local.tags.app_name}-web-tls"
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
        # },
        {
          name        = kubernetes_manifest.listeners.manifest.metadata.name
          namespace   = kubernetes_manifest.listeners.manifest.metadata.namespace
          kind        = "ListenerSet"
          group       = "gateway.networking.k8s.io"
          sectionName = "${local.tags.app_name}-web-${local.tags.env}-tls"
        }
      ]
      hostnames = [local.app_routes.web]
      rules = [
        {
          backendRefs = [
            {
              "name" = "${local.tags.app_name}-web"
              "port" = local.ports.tls
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "web_http_route" {
  manifest = {
    apiVersion = "gateway.networking.k8s.io/v1"
    kind       = "HTTPRoute"
    metadata = {
      name      = "${local.tags.app_name}-web-http"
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
          sectionName = "${local.tags.app_name}-web-${local.tags.env}-http"
        }
      ]
      hostnames = [local.app_routes.web]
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


# resource "kubernetes_manifest" "index_tls_route" {
#   manifest = {
#     apiVersion = "gateway.networking.k8s.io/v1"
#     kind       = "TLSRoute"
#     metadata = {
#       name      = "${local.tags.app_name}-index-tls"
#       namespace = local.tags.env
#       labels = {
#         app = "${local.tags.app_name}"
#         env = "${local.tags.env}"
#       }
#     }
#     spec = {
#       parentRefs = [
#         {
#           name        = local.k8_gateway.name
#           namespace   = local.tags.root_name
#           sectionName = "tls"
#         }
#       ]
#       hostnames = [
#         "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
#       ]
#       rules = [
#         {
#           backendRefs = [
#             {
#               "name" = "${local.tags.app_name}-web"
#               "port" = local.ports.tls
#             }
#           ]
#         }
#       ]
#     }
#   }
# }

# resource "kubernetes_manifest" "index_http_route" {
#   manifest = {
#     apiVersion = "gateway.networking.k8s.io/v1"
#     kind       = "HTTPRoute"
#     metadata = {
#       name      = "${local.tags.app_name}-index-http"
#       namespace = local.tags.env
#       labels = {
#         app = "${local.tags.app_name}"
#         env = "${local.tags.env}"
#       }
#     }
#     spec = {
#       parentRefs = [
#         # {
#         #   name        = local.k8_gateway.name
#         #   namespace   = local.tags.root_name
#         #   sectionName = "http"
#         # },
#         {
#           name        = kubernetes_manifest.listeners.manifest.metadata.name
#           namespace   = local.tags.env
#           sectionName = "http"
#         }
#       ]
#       hostnames = [
#         "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
#       ]
#       rules = [
#         {
#           filters = [
#             {
#               type = "RequestRedirect"
#               requestRedirect = {
#                 scheme     = "https"
#                 statusCode = "301"
#               }
#             }
#           ]
#         }
#       ]
#     }
#   }
# }
