
resource "kubernetes_manifest" "web_sub_route" {
  count = var.env == "prod" ? 1 : 0

  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${var.app_name}-web-sub-http-route"
      "namespace" = var.env
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = var.gateway_name
          "namespace" = var.root_name
        }
      ]
      "hostnames" = [
        "web.${var.domain_prefix}${var.app_name}.${var.dns_name}"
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
              "name" = "${var.app_name}-web-svc"
              "port" = "80"
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "web_path_route" {
  count = var.env == "prod" ? 1 : 0

  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${var.app_name}-web-path-http-route"
      "namespace" = var.env
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = var.gateway_name
          "namespace" = var.root_name
        }
      ]
      "hostnames" = [
        "${var.domain_prefix}${var.app_name}.${var.dns_name}"
      ]
      "rules" = [
        {
          "matches" = [
            {
              "path" = {
                "type"  = "PathPrefix"
                "value" = "/web"
              }
            }
          ]
          "backendRefs" = [
            {
              "name" = "${var.app_name}-web-svc"
              "port" = "80"
            }
          ]
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "web_root_route" {
  count = var.env == "prod" ? 1 : 0

  manifest = {
    "apiVersion" = "gateway.networking.k8s.io/v1"
    "kind"       = "HTTPRoute"
    "metadata" = {
      "name"      = "${var.app_name}-web-root-http-route"
      "namespace" = var.env
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "parentRefs" = [
        {
          "name"      = var.gateway_name
          "namespace" = var.root_name
        }
      ]
      "hostnames" = [
        "${var.domain_prefix}${var.app_name}.${var.dns_name}"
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
              "name" = "${var.app_name}-web-svc"
              "port" = "80"
            }
          ]
        }
      ]
    }
  }
}
