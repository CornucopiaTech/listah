
resource "kubernetes_manifest" "web_tls_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "TLSRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-tls-route"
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
        "web.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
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
              "name" = "${local.tags.app_name}-web-svc"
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
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-http-route"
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
        "web.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}"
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

resource "kubernetes_manifest" "web_path_tls_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "TLSRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-path-tls-route"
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
                "value" = "/web"
              }
            },
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/"
              }
            }
          ]
          "backendRefs" = [
            {
              "name" = "${local.tags.app_name}-web-svc"
              "port" = local.ports.tls
            }
          ]
        },
      ]
    }
  }
}

resource "kubernetes_manifest" "web_path_http_route" {
  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-path-http-route"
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
                "value" = "/web"
              }
            },
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/"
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
