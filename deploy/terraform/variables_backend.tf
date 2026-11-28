


variable "location" {
  type        = string
  description = "Region used in deployment"
}

variable "root_name" {
  type        = string
  description = "Root/stack name defined in labels/tags"
  default     = "meristas"
}

variable "app_name" {
  type        = string
  description = "app name within root/stack defined in labels/tags"
  default     = "listah"
}

variable "env" {
  type        = string
  description = "deployment environment"
}

variable "resource_group_name" {
  type        = string
  description = "Resource group name"
}

variable "storage_account_name" {
  type        = string
  description = "Storage account name"
}

variable "state_management_container_name" {
  type        = string
  description = "Container where state files are maintained"
}

variable "state_management_key" {
  type        = string
  description = "Prefix within bucket/container where state files are maintained"
}

variable "subscription_id" {
  type        = string
  description = "subscription id"
  sensitive   = true
}
