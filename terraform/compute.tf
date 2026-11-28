# ---------------- EC2 Key Pair ----------------
resource "aws_key_pair" "careerlink_key" {
  key_name   = "careerlink-key"
  public_key = file(var.public_key_path)
}

# ---------------- EC2 Instance ----------------
resource "aws_instance" "careerlink_server" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = aws_key_pair.careerlink_key.key_name
  subnet_id              = aws_subnet.careerlink_public_subnet.id
  vpc_security_group_ids = [aws_security_group.careerlink_sg.id]

  user_data = <<-EOF
    #!/bin/bash
    set -e
    echo "=== Installing Docker ==="
    dnf update -y
    dnf install -y docker git
    systemctl start docker
    systemctl enable docker
    usermod -aG docker ec2-user

    echo "=== Installing docker-compose plugin ==="
    mkdir -p /usr/local/lib/docker/cli-plugins
    curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64" -o /usr/local/lib/docker/cli-plugins/docker-compose
    chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

    echo "=== Cloning CareerLink repo ==="
    cd /home/ec2-user
    git clone https://github.com/${var.github_owner}/${var.github_repo}.git careerlink
    cd careerlink
    git checkout ${var.github_branch}

    echo "=== Building & starting containers ==="
    docker compose build
    docker compose up -d

    echo "=== Deployment complete ==="
  EOF

  tags = {
    Name = "careerlink-server"
  }
}
