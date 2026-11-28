
resource "kubernetes_manifest" "api_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${local.tags.app_name}-api-auth"
      "namespace" = "${local.tags.env}"
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "api"
        "tier"   = "backend"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = local.k8_secret_store
      }
      "target" = {
        "name"           = "${local.tags.app_name}-api-auth"
        "creationPolicy" = "Owner"
      }
      "data" = [
        {
          "secretKey" = "api_auth_key"
          "remoteRef" = {
            "key"      = "secret/${azurerm_key_vault_secret.api_secrets.name}"
            "property" = "auth_key"
          }
        },
        {
          "secretKey" = "api_auth_domain"
          "remoteRef" = {
            "key"      = "secret/${azurerm_key_vault_secret.api_secrets.name}"
            "property" = "auth_domain"
          }
        },
      ]
    }
  }
}
