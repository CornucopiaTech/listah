
resource "kubernetes_manifest" "app_cert" {
  manifest = {
    apiVersion = "cert-manager.io/v1"
    kind       = "Certificate"
    metadata = {
      name      = "${local.tags.app_name}-tls"
      namespace = local.tags.env
    }
    spec = {
      secretName = "${local.tags.app_name}-tls"
      privateKey = {
        rotationPolicy = "Always"
      }
      dnsNames = [
        "${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
        "api.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
        "web.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
        "www.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
        "www.api.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
        "www.web.${local.domain_prefix}${local.tags.app_name}.${local.dns_zone.name}",
      ]
      usages = [
        "digital signature",
        "key encipherment",
        "server auth",
      ]
      issuerRef = {
        name = local.k8_cluster_issuer
        kind = "ClusterIssuer"
      }
    }
  }
}
