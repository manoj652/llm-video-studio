output "cloud_run_url" {
  description = "URL of the Cloud Run service"
  value       = google_cloud_run_service.service.status[0].url
}

output "video_bucket" {
  description = "Name of the Cloud Storage bucket for videos"
  value       = google_storage_bucket.videos.name
}

output "artifact_registry" {
  description = "Artifact Registry repository URL"
  value       = google_artifact_registry_repository.repo.repository_id
}