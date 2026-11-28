output "server_public_ip" {
  description = "Public IP of the CareerLink application server"
  value       = aws_instance.careerlink_server.public_ip
}

output "server_public_dns" {
  description = "Public DNS name of the CareerLink application server"
  value       = aws_instance.careerlink_server.public_dns
}

output "frontend_url" {
  description = "URL to access the CareerLink frontend"
  value       = "http://${aws_instance.careerlink_server.public_ip}"
}

output "api_gateway_url" {
  description = "URL of the API Gateway"
  value       = "http://${aws_instance.careerlink_server.public_ip}:8080"
}

output "eureka_dashboard_url" {
  description = "URL of the Eureka service registry dashboard"
  value       = "http://${aws_instance.careerlink_server.public_ip}:8761"
}

output "ssh_command" {
  description = "SSH into the server"
  value       = "ssh -i ${var.public_key_path} ec2-user@${aws_instance.careerlink_server.public_ip}"
}
