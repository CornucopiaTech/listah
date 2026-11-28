
resource "kubernetes_manifest" "api_svc" {
  manifest = {
    "apiVersion" = "v1"
    "kind"       = "Service"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-svc"
      "namespace" = local.tags.env
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "api"
        "tier"   = "backend"
      }
    }
    "spec" = {
      "type" = "ClusterIP"
      "selector" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "api"
        "tier"   = "backend"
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
