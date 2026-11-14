
resource "kubernetes_manifest" "pgdb_cluster" {
  manifest = {
    apiVersion = "postgresql.cnpg.io/v1"
    kind       = "Cluster"
    metadata = {
      name      = "${var.app_name}-pgdb-cluster"
      namespace = "${var.env}"
      labels = {
        "app.kubernetes.io/name"      = "${var.app_name}-pgdb-cluster"
        "app.kubernetes.io/version"   = "18.0"
        "app.kubernetes.io/component" = "database-cluster"
        "app.kubernetes.io/part-of"   = "${var.app_name}"
        "app.kubernetes.io/layer"     = "data"
        "app"                         = "${var.app_name}"
        "env"                         = "${var.env}"
        "target"                      = "pgdb"
        "tier"                        = "data"
      }
    }
    spec = {
      instances             = "1"
      imageName             = "ghcr.io/cloudnative-pg/postgresql:18.0-system-trixie"
      enableSuperuserAccess = true
      superuserSecret = {
        name = kubernetes_manifest.pgdb_super_user_secrets.manifest.spec.target.name
      }
      bootstrap = {
        initdb = {
          database = local.db_usernames_map.appuser
          owner    = local.db_usernames_map.appuser
          secret = {
            name = kubernetes_manifest.pgdb_app_user_secrets.manifest.spec.target.name
          }
        }
      }
      managed = {
        roles = [
          {
            name     = local.db_usernames_map.appuser
            createdb = "true"
            login    = "true"
          },
          {
            name            = local.db_usernames_map.rw_role
            ensure          = "present"
            login           = "true"
            superuser       = "false"
            createdb        = "false"
            createrole      = "false"
            inherit         = "true"
            replication     = "false"
            bypassrls       = "false"
            connectionLimit = "50"
            passwordSecret = {
              name = kubernetes_manifest.pgdb_rw_role_secrets.manifest.spec.target.name
            }
          },
          {
            name            = local.db_usernames_map.ro_role
            ensure          = "present"
            login           = "true"
            superuser       = "false"
            createdb        = "false"
            createrole      = "false"
            inherit         = "true"
            replication     = "false"
            bypassrls       = "false"
            connectionLimit = "50"
            passwordSecret = {
              name = kubernetes_manifest.pgdb_ro_role_secrets.manifest.spec.target.name
            }
          },
          {
            name            = local.db_usernames_map.admin_role
            ensure          = "present"
            login           = "true"
            superuser       = "true"
            createdb        = "true"
            createrole      = "true"
            inherit         = "true"
            replication     = "true"
            bypassrls       = "false"
            connectionLimit = "5"
            inRoles = [
              "pg_monitor",
              "pg_signal_backend"
            ]
            passwordSecret = {
              name = kubernetes_manifest.pgdb_admin_role_secrets.manifest.spec.target.name
            }
          },
        ]
      }
      storage = {
        size         = "30Gi"
        storageClass = var.storage_class
        pvcTemplate = {
          accessModes = [
            "ReadWriteOnce"
          ]
        }
      }
      resources = {
        requests = {
          cpu    = "100m"          #0.1
          memory = "214748364800m" #0.2Gi
        }
        limits = {
          cpu    = "200m"          #0.2
          memory = "429496729600m" #0.4Gi
        }
      }
      affinity = {
        enablePodAntiAffinity = "true"
        topologyKey           = "topology.kubernetes.io/zone"
        podAntiAffinityType   = "preferred"
      }
      postgresql = {
        parameters = {
          max_connections            = "100"
          shared_buffers             = "64MB"
          archive_mode               = "on"
          archive_timeout            = "5min"
          dynamic_shared_memory_type = "posix"
          full_page_writes           = "on"
          logging_collector          = "on"
          log_destination            = "csvlog"
          log_directory              = "/controller/log"
          log_filename               = "postgres"
          log_rotation_age           = "0"
          log_rotation_size          = "0"
          log_truncate_on_rotation   = "false"
          max_parallel_workers       = "32"
          max_replication_slots      = "32"
          max_worker_processes       = "32"
          shared_memory_type         = "mmap"
          shared_preload_libraries   = ""
          ssl_max_protocol_version   = "TLSv1.3"
          ssl_min_protocol_version   = "TLSv1.3"
          wal_keep_size              = "512MB"
          wal_level                  = "logical"
          wal_log_hints              = "on"
          wal_sender_timeout         = "5s"
          wal_receiver_timeout       = "5s"
        }
      }
    }
  }
}
