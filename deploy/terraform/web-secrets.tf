
resource "kubernetes_manifest" "web_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${local.tags.app_name}-web-auth"
      "namespace" = "${local.tags.env}"
      "labels" = {
        "app"    = "${local.tags.app_name}"
        "env"    = "${local.tags.env}"
        "target" = "web"
        "tier"   = "frontend"
      }
    }
    "spec" = {
      "refreshInterval" = "0h00m30s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = local.k8_secret_store
      }
      "target" = {
        "name"           = "${local.tags.app_name}-web-auth"
        "creationPolicy" = "Owner"
      }
      "data" = [
        {
          "secretKey" = "web_auth_key"
          "remoteRef" = {
            "key"      = "secret/${azurerm_key_vault_secret.web_secrets.name}"
            "property" = "auth_key"
          }
        },
      ]
    }
  }
}
