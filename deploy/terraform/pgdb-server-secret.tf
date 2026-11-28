# resource "kubernetes_manifest" "pgdb_secrets" {
#   manifest = {
#     "apiVersion" = "external-secrets.io/v1"
#     "kind"       = "ExternalSecret"
#     "metadata" = {
#       "name"    = "${var.root_name}-pgdb-flex-server-secret"
#       namespace = local.tags.env
#     }
#     "spec" = {
#       "refreshInterval" = "1h00m00s"
#       "secretStoreRef" = {
#         "kind" = "ClusterSecretStore"
#         "name" = local.k8_secret_store
#       }
#       "target" = {
#         "name"           = "${local.tags.root_name}-pgdb-flex-server-secret"
#         "creationPolicy" = "Owner"
#       }
#       "data" = [
#         {
#           "secretKey" = "username"
#           "remoteRef" = {
#             "key"      = "secret/${local.db_secrets}"
#             "property" = "username"
#           }
#         },
#         {
#           "secretKey" = "password"
#           "remoteRef" = {
#             "key"      = "secret/${local.db_secrets}"
#             "property" = "password"
#           }
#         }
#       ]
#     }
#   }
# }
