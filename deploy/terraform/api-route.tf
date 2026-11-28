
resource "kubernetes_manifest" "api_tls_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "TLSRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-tls-route"
      "namespace" = local.tags.env
      "labels" = {
        "app" = "${local.tags.app_name}"
        "env" = "${local.tags.env}"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = local.k8_gateway.name
          "namespace" = local.tags.root_name
          sectionName = "tls-pass"
        }
      ]
      "hostnames" = [
        "api.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
      ]
      "rules" = [
        {
          "matches" = [
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/"
              }
            }
          ]
          "backendRefs" = [
            {
              "name" = "${local.tags.app_name}-api-svc"
              "port" = local.ports.tls
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "api_http_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-sub-http-route"
      "namespace" = local.tags.env
      "labels" = {
        "app" = "${local.tags.app_name}"
        "env" = "${local.tags.env}"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = local.k8_gateway.name
          "namespace" = local.tags.root_name
          sectionName = "http"
        }
      ]
      "hostnames" = [
        "api.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
      ]
      "rules" = [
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

resource "kubernetes_manifest" "api_path_tls_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "TLSRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-path-tls-route"
      "namespace" = local.tags.env
      "labels" = {
        "app" = "${local.tags.app_name}"
        "env" = "${local.tags.env}"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = local.k8_gateway.name
          "namespace" = local.tags.root_name
          sectionName = "tls-pass"
        }
      ]
      "hostnames" = [
        "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
      ]
      "rules" = [
        {
          "matches" = [
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/api"
              }
            }
          ]
          filters = [
            {
              type = "URLRewrite"
              urlRewrite = {
                path = {
                  type               = "ReplacePrefixMatch"
                  replacePrefixMatch = "/"
                }
              }
            }
          ]
          "backendRefs" = [
            {
              "name" = "${local.tags.app_name}-api-svc"
              "port" = local.ports.tls
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "api_path_http_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-path-http-route"
      "namespace" = local.tags.env
      "labels" = {
        "app" = "${local.tags.app_name}"
        "env" = "${local.tags.env}"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = local.k8_gateway.name
          "namespace" = local.tags.root_name
          sectionName = "http"
        }
      ]
      "hostnames" = [
        "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
      ]
      "rules" = [
        {
          "matches" = [
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/api"
              }
            }
          ]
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





# resource "kubernetes_manifest" "api_path_route" {
#   # count = local.tags.env == "prod" ? 1 : 0

#   manifest = {
#     "apiVersion" = "gateway.networking.k8s.io/v1"
#     "kind"       = "HTTPRoute"
#     "metadata" = {
#       "name"      = "${local.tags.app_name}-api-path-http-route"
#       "namespace" = local.tags.env
#       "labels" = {
#         "app"    = "${local.tags.app_name}"
#         "env"    = "${local.tags.env}"
#         "target" = "api"
#         "tier"   = "backend"
#       }
#     }
#     "spec" = {
#       "parentRefs" = [
#         {
#           "name"      = local.k8_gateway.name
#           "namespace" = local.tags.root_name
#         }
#       ]
#       "hostnames" = [
#         "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
#       ]
#       "rules" = [
#         {
#           "matches" = [
#             {
#               "path" = {
#                 "type"  = "PathPrefix"
#                 "value" = "/api"
#               }
#             }
#           ]
#           filters = [
#             {
#               type = "URLRewrite"
#               urlRewrite = {
#                 path = {
#                   type               = "ReplacePrefixMatch"
#                   replacePrefixMatch = "/"
#                 }
#               }
#             }
#           ]
#           "backendRefs" = [
#             {
#               "name" = "${local.tags.app_name}-api-svc"
#               "port" = "80"
#             }
#           ]
#         }
#       ]
#     }
#   }
# }
