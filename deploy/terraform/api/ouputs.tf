output "api_config" {
  type = object({
    host = string
  })
  value = {
    host = "${kubernetes_manifest.api_svc.manifest.metadata.name}.${var.env}.svc.cluster.local"
  }
}
