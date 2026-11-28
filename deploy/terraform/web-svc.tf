
resource "kubernetes_manifest" "web_svc" {
  manifest = {
    "apiVersion" = "v1"
    "kind"       = "Service"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-svc"
      "namespace" = local.tags.env
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "type" = "ClusterIP"
      "selector" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
      "ports" = [
        {
          "name"       = "http"
          "port"       = 80
          "targetPort" = "http"
        },
        {
          "name"       = "https"
          "port"       = 443
          "targetPort" = "https"
        }
      ]
    }
  }
}
