
resource "kubernetes_manifest" "web_svc" {
  manifest = {
    "apiVersion" = "v1"
    "kind"       = "Service"
    "metadata" = {
      "name"      = "${var.app_name}-web-svc"
      "namespace" = var.env
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "type" = "ClusterIP"
      "selector" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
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
