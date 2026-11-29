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
            mode = "Passthrough"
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
        # # API TLS 2
        # {
        #   name     = "${local.tags.app_name}-api-${local.tags.env}-tls"
        #   hostname = "api.${local.tags.app_name}.${local.domain_prefix}${local.dns_zone.name}"
        #   port     = local.ports.tls
        #   protocol = "TLS"
        #   tls = {
        #     mode = "Passthrough"
        #   }
        #   allowedRoutes = {
        #     namespaces = {
        #       from = "Selector"
        #       selector = {
        #         matchLabels = {
        #           shared-gateway-access = "true"
        #         }
        #       }
        #     }
        #   }
        # },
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
        # # API HTTP 2
        # {
        #   name     = "${local.tags.app_name}-api-${local.tags.env}-http"
        #   hostname = "api.${local.tags.app_name}.${local.domain_prefix}${local.dns_zone.name}"
        #   port     = local.ports.http
        #   protocol = "HTTP"
        #   allowedRoutes = {
        #     namespaces = {
        #       from = "Selector"
        #       selector = {
        #         matchLabels = {
        #           shared-gateway-access = "true"
        #         }
        #       }
        #     }
        #   }
        # },
        # ================== WEB
        # Web TLS 1
        {
          name     = "${local.tags.app_name}-web-${local.tags.env}-tls"
          hostname = local.app_routes.web
          port     = local.ports.tls
          protocol = "TLS"
          tls = {
            mode = "Passthrough"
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
        # # Web TLS 2
        # {
        #   name     = "${local.tags.app_name}-web-${local.tags.env}-tls"
        #   hostname = "web.${local.tags.app_name}.${local.domain_prefix}${local.dns_zone.name}"
        #   port     = local.ports.tls
        #   protocol = "TLS"
        #   tls = {
        #     mode = "Passthrough"
        #   }
        #   allowedRoutes = {
        #     namespaces = {
        #       from = "Selector"
        #       selector = {
        #         matchLabels = {
        #           shared-gateway-access = "true"
        #         }
        #       }
        #     }
        #   }
        # },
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
        # # Web HTTP 2
        # {
        #   name     = "${local.tags.app_name}-web-${local.tags.env}-http"
        #   hostname = "web.${local.tags.app_name}.${local.domain_prefix}${local.dns_zone.name}"
        #   port     = local.ports.http
        #   protocol = "HTTP"
        #   allowedRoutes = {
        #     namespaces = {
        #       from = "Selector"
        #       selector = {
        #         matchLabels = {
        #           shared-gateway-access = "true"
        #         }
        #       }
        #     }
        #   }
        # },
      ]
    }
  }
}
