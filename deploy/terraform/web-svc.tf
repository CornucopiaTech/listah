
resource "kubernetes_service_v1" "web_svc" {
  metadata {
    name      = "${local.tags.app_name}-web"
    namespace = local.tags.env
    labels = {
      app    = "${local.tags.app_name}"
      env    = "${local.tags.env}"
      target = "web"
      tier   = "frontend"
    }
  }
  spec {
    type = "ClusterIP"
    selector = {
      app    = "${local.tags.app_name}"
      env    = "${local.tags.env}"
      target = "web"
      tier   = "frontend"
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
