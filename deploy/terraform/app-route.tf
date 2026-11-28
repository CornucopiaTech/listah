
# resource "kubernetes_manifest" "root_tls_route" {
#   manifest = {
#     "apiVersion" = "gateway.networking.k8s.io/v1"
#     "kind"       = "TLSRoute"
#     "metadata" = {
#       "name"      = "${local.tags.app_name}-root-tls-route"
#       "namespace" = local.tags.env
#       "labels" = {
#         "app" = "${local.tags.app_name}"
#         "env" = "${local.tags.env}"
#       }
#     }
#     "spec" = {
#       "parentRefs" = [
#         {
#           "name"      = local.k8_gateway.name
#           "namespace" = local.tags.root_name
#           sectionName = "tls-pass"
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
#               "port" = local.ports.tls
#             }
#           ]
#         },
#         {
#           "matches" = [
#             {
#               "path" = {
#                 "type"  = "PathPrefix"
#                 "value" = "/web"
#               }
#             }
#           ]
#           "backendRefs" = [
#             {
#               "name" = "${local.tags.app_name}-web-svc"
#               "port" = local.ports.tls
#             }
#           ]
#         },
#         {
#           "matches" = [
#             {
#               "path" = {
#                 "type"  = "PathPrefix"
#                 "value" = "/"
#               }
#             }
#           ]
#           "backendRefs" = [
#             {
#               "name" = "${local.tags.app_name}-web-svc"
#               "port" = local.ports.tls
#             }
#           ]
#         },
#       ]
#     }
#   }
# }

# resource "kubernetes_manifest" "root_http_route" {
#   manifest = {
#     "apiVersion" = "gateway.networking.k8s.io/v1"
#     "kind"       = "HTTPRoute"
#     "metadata" = {
#       "name"      = "${local.tags.app_name}-root-http-route"
#       "namespace" = local.tags.env
#       "labels" = {
#         "app" = "${local.tags.app_name}"
#         "env" = "${local.tags.env}"
#       }
#     }
#     "spec" = {
#       "parentRefs" = [
#         {
#           "name"      = local.k8_gateway.name
#           "namespace" = local.tags.root_name
#           sectionName = "http"
#         }
#       ]
#       "hostnames" = [
#         "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
#       ]
#       "rules" = [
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

# resource "kubernetes_manifest" "http_root_route" {
#   # count = local.tags.env == "prod" ? 1 : 0

#   manifest = {
#     "apiVersion" = "gateway.networking.k8s.io/v1"
#     "kind"       = "HTTPRoute"
#     "metadata" = {
#       "name"      = "${local.tags.app_name}-web-root-http-route"
#       "namespace" = local.tags.env
#       "labels" = {
#         "app" = "${local.tags.app_name}"
#         "env" = "${local.tags.env}"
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
#         },
#         {
#           "matches" = [
#             {
#               "path" = {
#                 "type"  = "PathPrefix"
#                 "value" = "/web"
#               }
#             }
#           ]
#           "backendRefs" = [
#             {
#               "name" = "${local.tags.app_name}-web-svc"
#               "port" = "80"
#             }
#           ]
#         },
#         {
#           "matches" = [
#             {
#               "path" = {
#                 "type"  = "PathPrefix"
#                 "value" = "/"
#               }
#             }
#           ]
#           "backendRefs" = [
#             {
#               "name" = "${local.tags.app_name}-web-svc"
#               "port" = "80"
#             }
#           ]
#         },
#       ]
#     }
#   }
# }
