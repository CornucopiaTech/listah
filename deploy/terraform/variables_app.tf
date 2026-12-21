

variable "app_vault" {
  type        = string
  description = "Name of Vault"
}

variable "root_rg" {
  type        = string
  description = "Resource group name of K8 cluster"
}

variable "k8_cluster_name" {
  type        = string
  description = "Name of K8 cluster"
}

variable "k8_control_plane_identity_name" {
  type        = string
  description = "Name of K8 control plane identity"
}

variable "k8_cert_cluster_issuer" {
  type        = string
  description = "Name for k8_cert_cluster_issuer"
}

variable "container_registry_name" {
  type        = string
  description = "Name of container registry"
}

variable "gateway_name" {
  type        = string
  description = "Name for app gateway"
}

variable "app_dns_name" {
  type        = string
  description = "Name for Az public DNS"
}

variable "gateway_ip" {
  type        = string
  description = "IP address for K8 cluster gateway host"
}


variable "secret_store_name" {
  type        = string
  description = "Name for K8 app secret store"
}

variable "pgdb_server_name" {
  type        = string
  description = "Name for pgdb server"
}

variable "pgdb_secret_name" {
  type        = string
  description = "Name for pgdb server secret"
}

variable "pgdb_k8_secret_name" {
  type        = string
  description = "Name for pgdb server k8 secret"
}

variable "pgdb_image_url" {
  sensitive   = true
  type        = string
  description = "Image URL for pgdb"
}



variable "api_auth_domain" {
  sensitive   = true
  type        = string
  description = "Auth domain for API"
}

variable "api_auth_key" {
  sensitive   = true
  type        = string
  description = "Auth key for API"
}

variable "api_image_url" {
  sensitive   = true
  type        = string
  description = "Image URL for API"
}

variable "web_auth_key" {
  sensitive   = true
  type        = string
  description = "Auth key for web"
}

variable "web_image_url" {
  sensitive   = true
  type        = string
  description = "Image URL for web"
}
