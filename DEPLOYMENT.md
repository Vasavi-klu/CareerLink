# CareerLink — Cloud Deployment Guide

Docker + Terraform (AWS) step-by-step deployment.

---

## 0. Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed
- [Terraform CLI](https://developer.hashicorp.com/terraform/install) installed
- AWS account + [AWS CLI](https://aws.amazon.com/cli/) configured (`aws configure`)
- SSH key pair (`ssh-keygen -t rsa -b 4096`)
- The project pushed to GitHub (repo `Vasavi-klu/CareerLink`)

---

## Part A — Run locally with Docker Compose

Builds and starts all 7 services + PostgreSQL in one command.

```bash
docker compose up --build
```

Wait ~5 minutes for all services to register with Eureka, then open:

| Service        | URL                          |
|----------------|------------------------------|
| Frontend       | http://localhost             |
| API Gateway    | http://localhost:8080        |
| Eureka dashboard | http://localhost:8761       |

Stop everything:

```bash
docker compose down -v
```

---

## Part B — Deploy to AWS with Terraform

### Step 1 — Configure AWS CLI

```bash
aws configure
# AWS Access Key ID: <your-key>
# AWS Secret Access Key: <your-secret>
# Default region name: us-east-1
# Default output format: json
```

### Step 2 — Find the Amazon Linux 2023 AMI ID for your region

```bash
aws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-*-x86_64" "Name=state,Values=available" --query "sort_by(Images, &CreationDate)[-1].ImageId" --output text
```

### Step 3 — Create an SSH key pair (if you don't have one)

```bash
ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa
```

### Step 4 — Configure Terraform variables

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars`:

```hcl
aws_region      = "us-east-1"
ami_id          = "ami-xxxxxxxxxxxxxxxxx"   # from Step 2
instance_type   = "t2.medium"
public_key_path = "~/.ssh/id_rsa.pub"
github_owner    = "Vasavi-klu"
github_repo     = "CareerLink"
github_branch   = "main"
```

### Step 5 — Initialize and apply Terraform

```bash
terraform init
terraform plan
terraform apply
```

Type `yes` when prompted. Terraform will create:
- VPC + public subnet + internet gateway
- Security group (ports 22, 80, 8080, 8761)
- EC2 instance (t2.medium) with Docker pre-installed
- User-data script that clones the repo, builds, and starts all containers

### Step 6 — Wait for deployment to finish

The user-data script takes ~10–15 minutes. Check progress:

```bash
ssh -i ~/.ssh/id_rsa ec2-user@<server_public_ip>
tail -f /var/log/cloud-init-output.log
```

Verify all containers are running:

```bash
cd /home/ec2-user/careerlink
docker compose ps
```

### Step 7 — Access the deployed application

Terraform prints these outputs at the end:

| Output             | URL                                            |
|--------------------|------------------------------------------------|
| `frontend_url`     | `http://<server_public_ip>`                    |
| `api_gateway_url`  | `http://<server_public_ip>:8080`               |
| `eureka_dashboard` | `http://<server_public_ip>:8761`               |

Open `http://<server_public_ip>` in your browser — this is your **working, accessible deployment URL**.

---

## Part C — Cleanup

```bash
cd terraform
terraform destroy
```

Type `yes` to remove all AWS resources.

---

## Architecture

```
                    ┌─────────────────────────┐
                    │   EC2 (t2.medium)       │
                    │  ┌───────────────────┐  │
                    │  │  nginx (port 80)  │  │  ← Frontend
                    │  │  + React app      │  │
                    │  └─────────┬─────────┘  │
                    │            │ /api       │
                    │  ┌─────────▼─────────┐  │
                    │  │ API Gateway :8080 │  │
                    │  └─────────┬─────────┘  │
                    │            │ lb://      │
                    │  ┌─────────▼─────────┐  │
                    │  │  Eureka :8761     │  │
                    │  └───────────────────┘  │
                    │   auth / profile /      │
                    │   job / application     │
                    │   (Spring Boot jars)    │
                    │  ┌───────────────────┐  │
                    │  │ PostgreSQL :5432  │  │
                    │  └───────────────────┘  │
                    └─────────────────────────┘
```
