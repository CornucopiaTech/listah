
resource "kubernetes_manifest" "pgdb_super_user_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${var.app_name}-pgdb-super-user"
      "namespace" = "${var.env}"
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "pgdb"
        "tier"   = "data"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = var.secret_store
      }
      "target" = {
        "name"           = "${var.app_name}-pgdb-super-user"
        "creationPolicy" = "Owner"
        "template" = {
          "metadata" = {
            "labels" = {
              "cnpg.io/reload" = "true"
            }
          }
        }
      }
      "data" = [
        {
          "secretKey" = "username"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "superuser_username"
          }
        },
        {
          "secretKey" = "password"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "superuser_password"
          }
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "pgdb_app_user_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${var.app_name}-pgdb-app-user"
      "namespace" = "${var.env}"
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "pgdb"
        "tier"   = "data"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = var.secret_store
      }
      "target" = {
        "name"           = "${var.app_name}-pgdb-app-user"
        "creationPolicy" = "Owner"
        "template" = {
          "metadata" = {
            "labels" = {
              "cnpg.io/reload" = "true"
            }
          }
        }
      }
      "data" = [
        {
          "secretKey" = "username"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "appuser_username"
          }
        },
        {
          "secretKey" = "password"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "appuser_password"
          }
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "pgdb_rw_role_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${var.app_name}-pgdb-rw-role"
      "namespace" = "${var.env}"
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "pgdb"
        "tier"   = "data"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = var.secret_store
      }
      "target" = {
        "name"           = "${var.app_name}-pgdb-rw-role"
        "creationPolicy" = "Owner"
        "template" = {
          "metadata" = {
            "labels" = {
              "cnpg.io/reload" = "true"
            }
          }
        }
      }
      "data" = [
        {
          "secretKey" = "username"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "rw_role_username"
          }
        },
        {
          "secretKey" = "password"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "rw_role_password"
          }
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "pgdb_ro_role_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${var.app_name}-pgdb-ro-role"
      "namespace" = "${var.env}"
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "pgdb"
        "tier"   = "data"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = var.secret_store
      }
      "target" = {
        "name"           = "${var.app_name}-pgdb-ro-role"
        "creationPolicy" = "Owner"
        "template" = {
          "metadata" = {
            "labels" = {
              "cnpg.io/reload" = "true"
            }
          }
        }
      }
      "data" = [
        {
          "secretKey" = "username"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "ro_role_username"
          }
        },
        {
          "secretKey" = "password"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "ro_role_password"
          }
        }
      ]
    }
  }
}

resource "kubernetes_manifest" "pgdb_admin_role_secrets" {
  manifest = {
    "apiVersion" = "external-secrets.io/v1"
    "kind"       = "ExternalSecret"
    "metadata" = {
      "name"      = "${var.app_name}-pgdb-admin-role"
      "namespace" = "${var.env}"
      "labels" = {
        "app"    = "${var.app_name}"
        "env"    = "${var.env}"
        "target" = "pgdb"
        "tier"   = "data"
      }
    }
    "spec" = {
      "refreshInterval" = "1h00m00s"
      "secretStoreRef" = {
        "kind" = "ClusterSecretStore"
        "name" = var.secret_store
      }
      "target" = {
        "name"           = "${var.app_name}-pgdb-admin-role"
        "creationPolicy" = "Owner"
        "template" = {
          "metadata" = {
            "labels" = {
              "cnpg.io/reload" = "true"
            }
          }
        }
      }
      "data" = [
        {
          "secretKey" = "username"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "admin_role_username"
          }
        },
        {
          "secretKey" = "password"
          "remoteRef" = {
            "key"      = "secret/${var.tags.app_name}-${var.env}-pgdb-${var.tags.location}"
            "property" = "admin_role_password"
          }
        }
      ]
    }
  }
}
