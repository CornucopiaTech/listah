



# API secrets
resource "azurerm_key_vault_secret" "api_secrets" {
  name         = "${local.tags.app_name}-${local.tags.env}-api-secrets-${local.tags.location}"
  value        = jsonencode(local.api_secrets)
  key_vault_id = local.vault.id
  tags = {
    for k in sort(keys(local.tags)) :
    k =>
    k == "res_purpose" ? "api secrets" :
    k == "env" ? local.tags.env :
    try(local.tags[k], null)
  }
}
