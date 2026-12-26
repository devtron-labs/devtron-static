---
title: Cloud Kubernetes FAQs | Devtron Platform Support
description: Explore frequently asked questions about Kubernetes across cloud platforms like AWS, Azure and GCP. Learn how Devtron simplifies multi-cloud operations.
label: Cloud
heading: 'Cloud Kubernetes: Frequently Asked Questions'
intro: Navigating cloud-native development? This FAQ page covers essential topics around cloud platforms, deployments, scalability, and DevOps best practices. Whether you're working with AWS, GCP, or Azure, or exploring hybrid and multi-cloud strategies, we break it down in simple terms. Learn how Devtron streamlines cloud-native application delivery with Kubernetes at its core. From infrastructure management to automated CI/CD pipelines, get answers that help you build, deploy, and scale with confidence in the cloud.
questions:
  - q: What are the security best practices for AKS clusters?
    a: <p><strong>Key security practices include:</strong><br/><br/>1. Enabling private clusters<br/>2. Using Azure Policy for governance<br/>3. Regularly rotating credentials and secrets<br/>4. Scanning container images for vulnerabilities<br/>5. Applying least-privilege access with Azure AD integration</p>
  - q: Can AKS be integrated with GitOps tools?
    a: <p>Yes, AKS can be integrated with GitOps tools like Argo CD and Flux CD. These tools enable continuous deployment workflows where Git repositories act as the single source of truth for cluster state streamlining automation and auditability.</p>
  - q: How does AKS support multi-tenancy and workload separation?
    a: <p>AKS supports multi-tenancy through namespaces, network policies, and Azure role-based access control (RBAC). These features help isolate workloads across teams or environments while maintaining security and governance.</p>
  - q: What are node pools in AKS, and why are they important?
    a: <p>Node pools in AKS allow you to group and manage sets of nodes with specific configurations (e.g., VM size, OS). This enables workload isolation, better cost management, and flexibility to run both Linux and Windows containers in the same cluster.</p>
  - q: What are the challenges of running self-managed Kubernetes on AWS?
    a: <p>Managing the control plane, ensuring high availability, handling upgrades, and integrating with AWS services can be complex and time-consuming.</p>
  - q: How does Devtron support Kubernetes deployments on AWS?
    a: <p>Devtron simplifies the deployment process by providing templates and automation tools, reducing the complexity of managing Kubernetes on AWS.</p>
  - q: Can I use Infrastructure as Code (IaC) tools with Kubernetes on AWS?
    a: <p>Yes, tools like Terraform and AWS CloudFormation can be used to provision and manage Kubernetes clusters and resources on AWS.</p>
  - q: What are the advantages of using EKS over self-managed Kubernetes on AWS?
    a: <p>EKS reduces the operational overhead by managing the control plane, provides better integration with AWS services, and offers enhanced security features.</p>
  - q: What options are available for running Kubernetes on AWS?
    a: <p>You can use Amazon EKS for a managed service experience, deploy Kubernetes manually on EC2 instances, or use tools like kops or kubeadm for more control over the setup.</p>
---
