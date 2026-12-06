variable "cloudflare_account_id" {
  type        = string
  description = "Cloudflare Account ID."
}

variable "cloudflare_zone_id" {
  type        = string
  description = "Cloudflare Zone ID for 0trust.dev."
}

variable "state_kv_namespace_id" {
  type        = string
  default     = ""
  description = "Legacy STATE_KV namespace ID (retained optional for CF Pages module compatibility)."
}

variable "pages_project_name" {
  type        = string
  default     = "0trust-lab-template"
  description = "Cloudflare Pages project name."
}

variable "lab_slug" {
  type        = string
  default     = "template-lab"
  description = "Canonical lab slug routed under lab.0trust.dev/<lab_slug>."
}

variable "gcp_project_id" {
  type        = string
  description = "GCP Project ID hosting Firestore Native, Artifact Registry, and Cloud Run."
}

variable "gcp_region" {
  type        = string
  default     = "us-central1"
  description = "GCP region for Cloud Run service deployment."
}

variable "cloud_run_image" {
  type        = string
  description = "Container image URI in Artifact Registry."
}

variable "firestore_collection" {
  type        = string
  default     = "kv_state"
  description = "Firestore Native collection name for state documents."
}

variable "lab_router_secret_id" {
  type        = string
  default     = "lab-router-secret"
  description = "GCP Secret Manager secret ID for X-Lab-Router-Secret validation."
}

variable "deployer_service_account_email" {
  type        = string
  default     = ""
  description = "Optional GitHub Actions WIF deployer SA email."
}

variable "environment" {
  type        = string
  default     = "production"
  description = "Deployment environment label."
}

variable "otlp_endpoint" {
  type        = string
  default     = ""
  description = "Optional OpenTelemetry OTLP HTTP collector endpoint."
}

variable "otlp_auth_header_secret_id" {
  type        = string
  default     = ""
  description = "Optional GCP Secret Manager secret ID for OTLP_AUTH_HEADER."
}
