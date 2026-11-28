variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "ami_id" {
  description = "Amazon Linux 2023 AMI ID (find via: aws ec2 describe-images --owners amazon --filters 'Name=name,Values=al2023-ami-*-x86_64' --query 'Images[0].ImageId')"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type (t2.medium recommended for 8 services)"
  type        = string
  default     = "t2.medium"
}

variable "public_key_path" {
  description = "Path to your SSH public key (e.g. ~/.ssh/id_rsa.pub)"
  type        = string
}

variable "github_owner" {
  description = "GitHub repo owner username"
  type        = string
}

variable "github_repo" {
  description = "GitHub repo name"
  type        = string
  default     = "CareerLink"
}

variable "github_branch" {
  description = "Git branch to deploy"
  type        = string
  default     = "main"
}
