



resource "azurerm_dns_a_record" "app" {
  for_each = toset(local.app_routes)

  name                = each.key
  zone_name           = local.dns_zone.name
  resource_group_name = local.rg.name
  ttl                 = 300
  records             = [local.k8_gateway.ip]
}
