output "db_config" {
  type = object({
    secret_name = string
    host        = string
  })
  value = {
    secret_name = kubernetes_manifest.pgdb_admin_role_secrets.manifest.spec.target.name
    host        = "${kubernetes_manifest.pgdb_cluster.manifest.metadata.name}-rw.${var.env}.svc.cluster.local"
  }
}
