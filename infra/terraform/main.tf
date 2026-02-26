terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
  required_version = ">= 1.0"
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

resource "google_artifact_registry_repository" "repo" {
  location      = var.gcp_region
  repository_id = "${var.app_name}-repo"
  format        = "DOCKER"
  description   = "Docker images for ${var.app_name}"
}

resource "google_cloud_run_service" "service" {
  name     = var.app_name
  location = var.gcp_region

  template {
    spec {
      containers {
        image = "${var.gcp_region}-docker.pkg.dev/${var.gcp_project_id}/${google_artifact_registry_repository.repo.repository_id}/${var.app_name}:latest"
        env {
          name  = "GOOGLE_CLOUD_PROJECT"
          value = var.gcp_project_id
        }
        env {
          name  = "VIDEO_BUCKET"
          value = google_storage_bucket.videos.name
        }
        resources {
          limits = {
            cpu    = "2000m"
            memory = "2Gi"
          }
        }
      }
      timeout_seconds = 300
    }
    metadata {
      annotations = {
        "run.googleapis.com/cpu-throttling" = "false"
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  autogenerate_revision_name = true
}

resource "google_storage_bucket" "videos" {
  name          = "${var.app_name}-videos-${random_id.suffix.hex}"
  location      = var.gcp_region
  force_destroy = true

  lifecycle_rule {
    condition {
      age = 30
    }
    action {
      type = "Delete"
    }
  }
}

resource "random_id" "suffix" {
  byte_length = 4
}

resource "google_artifact_registry_repository_iam_member" "cloudrun_invoker" {
  location   = var.gcp_region
  repository = google_artifact_registry_repository.repo.name
  role       = "roles/artifactregistry.reader"
  member     = "serviceAccount:${google_cloud_run_service.service.status[0].template[0].spec[0].containers[0].env[0].value}@${var.gcp_project_id}.iam.gserviceaccount.com"
}