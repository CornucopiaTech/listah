

# Web secrets
resource "azurerm_key_vault_secret" "web_secrets" {
  name         = "${local.tags.app_name}-${local.tags.env}-web-secrets-${local.tags.location}"
  value        = jsonencode(local.web_secrets)
  key_vault_id = local.vault.id
  tags = {
    for k in sort(keys(local.tags)) :
    k =>
    k == "res_purpose" ? "web secrets" :
    k == "env" ? local.tags.env :
    try(local.tags[k], null)
  }
}
