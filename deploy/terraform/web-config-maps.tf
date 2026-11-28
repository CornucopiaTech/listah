
resource "kubernetes_config_map_v1" "web_config_map" {
  metadata {
    name      = "${local.tags.app_name}-web-configmap"
    namespace = local.tags.env
    labels = {
      app    = local.tags.app_name
      env    = local.tags.env
      target = "web"
      tier   = "frontend"
    }
  }

  data = {
    LOG_LEVEL = "INFO"
    ENV       = local.tags.env
    APP_NAME  = local.tags.app_name
    API_URL   = "api.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}" # ToDo: This might be better done via Nginx proxying
    DEBUG     = "False"
  }
}
