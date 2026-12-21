
locals {
  tags = {
    root_name   = "${var.root_name}"
    app_name    = "${var.app_name}"
    controller  = "terraform-via-github-actions"
    location    = var.location
    env         = var.env
    res_purpose = null
  }
  image_url = {
    web  = var.web_image_url
    api  = var.api_image_url
    pgdb = var.pgdb_image_url
  }
  web_secrets = {
    auth_key = var.web_auth_key
  }
  api_secrets = {
    auth_domain = var.api_auth_domain
    auth_key    = var.api_auth_key
  }
  k8_gateway = {
    name = var.gateway_name
    ip   = var.gateway_ip
  }
  db_secrets             = var.pgdb_secret_name
  k8_db_secrets          = var.pgdb_k8_secret_name
  domain_prefix          = local.tags.env == "dev" ? "dev." : ""
  alt_domain_prefix      = local.tags.env == "dev" ? ".dev" : ""
  replicas               = local.tags.env == "dev" ? 1 : 2
  rg                     = data.azurerm_resource_group.app_rg
  vault                  = data.azurerm_key_vault.app_vault
  registry               = data.azurerm_container_registry.app_container_registry
  k8_cluster             = data.azurerm_kubernetes_cluster.k8_cluster
  k8_cert_cluster_issuer = var.k8_cert_cluster_issuer
  k8_id                  = data.azurerm_user_assigned_identity.k8_id
  k8_secret_store        = var.secret_store_name
  dns_zone               = data.azurerm_dns_zone.public_dns_zone
  pgdb_server            = data.azurerm_postgresql_flexible_server.app_pgdb_server
  # app_routes = [
  #   "${local.domain_prefix}${local.tags.app_name}",
  #   "api.${local.domain_prefix}${local.tags.app_name}",
  #   "web.${local.domain_prefix}${local.tags.app_name}",
  # ]
  app_routes_map = {
    index_alt = "${local.domain_prefix}${local.tags.app_name}",
    api_alt   = "api.${local.domain_prefix}${local.tags.app_name}",
    web_alt   = "web.${local.domain_prefix}${local.tags.app_name}",
    # Alt routes
    index = "${local.tags.app_name}${local.alt_domain_prefix}",
    api   = "api.${local.tags.app_name}${local.alt_domain_prefix}",
    web   = "web.${local.tags.app_name}${local.alt_domain_prefix}",
  }
  base_routes = sort([
    for k in setproduct(["", "www."], values(local.app_routes_map)) :
    "${k[0]}${k[1]}"
  ])
  web_base_routes = sort([
    for k in setproduct(
      ["", "www."],
      [local.app_routes_map.web, local.app_routes_map.web_alt]
    ) :
    "${k[0]}${k[1]}"
  ])
  api_base_routes = sort([
    for k in setproduct(
      ["", "www."],
      [local.app_routes_map.api, local.app_routes_map.api_alt]
    ) :
    "${k[0]}${k[1]}"
  ])
  sni = [
    for k in local.base_routes :
    "${k}.${local.dns_zone.name}"
  ]
  web_sni = [
    for k in local.web_base_routes :
    "${k}.${local.dns_zone.name}"
  ]
  api_sni = [
    for k in local.api_base_routes :
    "${k}.${local.dns_zone.name}"
  ]
  dns = local.base_routes[*]
  app_routes = {
    for k, v in local.app_routes_map :
    k => "${v}.${local.dns_zone.name}"
  }
  ports = {
    http = "80"
    tls  = "443"
  }
}
