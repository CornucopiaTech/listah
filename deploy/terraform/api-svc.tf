
resource "kubernetes_service_v1" "api_svc" {
  metadata {
    name      = "${local.tags.app_name}-api"
    namespace = local.tags.env
    labels = {
      app    = "${local.tags.app_name}"
      env    = "${local.tags.env}"
      target = "api"
      tier   = "backend"
    }
  }
  spec {
    type = "ClusterIP"
    selector = {
      app    = "${local.tags.app_name}"
      env    = "${local.tags.env}"
      target = "api"
      tier   = "backend"
    }
    port {
      name        = "http"
      port        = local.ports.http
      target_port = "http"
    }
    port {
      name        = "https"
      port        = local.ports.tls
      target_port = "https"
    }
  }
}
