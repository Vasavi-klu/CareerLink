terraform {
  required_version = ">= 1.3.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# ---------------- VPC ----------------
resource "aws_vpc" "careerlink_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name = "careerlink-vpc"
  }
}

# ---------------- Internet Gateway ----------------
resource "aws_internet_gateway" "careerlink_igw" {
  vpc_id = aws_vpc.careerlink_vpc.id

  tags = {
    Name = "careerlink-igw"
  }
}

# ---------------- Public Subnet ----------------
resource "aws_subnet" "careerlink_public_subnet" {
  vpc_id                  = aws_vpc.careerlink_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "${var.aws_region}a"
  map_public_ip_on_launch = true

  tags = {
    Name = "careerlink-public-subnet"
  }
}

# ---------------- Route Table ----------------
resource "aws_route_table" "careerlink_public_rt" {
  vpc_id = aws_vpc.careerlink_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.careerlink_igw.id
  }

  tags = {
    Name = "careerlink-public-rt"
  }
}

resource "aws_route_table_association" "careerlink_public_assoc" {
  subnet_id      = aws_subnet.careerlink_public_subnet.id
  route_table_id = aws_route_table.careerlink_public_rt.id
}
