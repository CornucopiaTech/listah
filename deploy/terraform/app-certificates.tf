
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
      dnsNames = local.sni
      usages = [
        "digital signature",
        "key encipherment",
        "server auth",
      ]
      issuerRef = {
        name = local.k8_cert_cluster_issuer
        kind = "ClusterIssuer"
      }
    }
  }
}

resource "kubernetes_manifest" "api_cert" {
  manifest = {
    apiVersion = "cert-manager.io/v1"
    kind       = "Certificate"
    metadata = {
      name      = "${local.tags.app_name}-api-tls"
      namespace = local.tags.env
    }
    spec = {
      secretName = "${local.tags.app_name}-api-tls"
      privateKey = {
        rotationPolicy = "Always"
      }
      dnsNames = local.api_sni
      usages = [
        "digital signature",
        "key encipherment",
        "server auth",
      ]
      issuerRef = {
        name = local.k8_cert_cluster_issuer
        kind = "ClusterIssuer"
      }
    }
  }
}

resource "kubernetes_manifest" "web_cert" {
  manifest = {
    apiVersion = "cert-manager.io/v1"
    kind       = "Certificate"
    metadata = {
      name      = "${local.tags.app_name}-web-tls"
      namespace = local.tags.env
    }
    spec = {
      secretName = "${local.tags.app_name}-web-tls"
      privateKey = {
        rotationPolicy = "Always"
      }
      dnsNames = local.web_sni
      usages = [
        "digital signature",
        "key encipherment",
        "server auth",
      ]
      issuerRef = {
        name = local.k8_cert_cluster_issuer
        kind = "ClusterIssuer"
      }
    }
  }
}
