
resource "azurerm_postgresql_flexible_server_database" "app_pgdb" {
  name      = "${local.tags.app_name}-${local.tags.env}"
  server_id = local.pgdb_server.id
  collation = "en_US.utf8"
  charset   = "UTF8"

  # prevent the possibility of accidental data loss
  lifecycle {
    prevent_destroy = true
  }
}
