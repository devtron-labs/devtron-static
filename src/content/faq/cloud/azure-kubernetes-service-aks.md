---
title: Azure Kubernetes Service (AKS) FAQ | Devtron
description: Find answers to common questions about Azure Kubernetes Service (AKS) and how Devtron simplifies AKS cluster management, deployment, and monitoring.
label: Azure Kubernetes Service (AKS)
heading: 'Azure Kubernetes Service (AKS): Frequently Asked Questions'
intro: Working with Azure Kubernetes Service (AKS)? This FAQ page answers key questions around AKS setup, scaling, security, and integrations. Whether you're new to AKS or managing production-grade workloads, get clear guidance on optimizing your Kubernetes experience on Azure. Learn how Devtron simplifies AKS management with automated deployments, built-in monitoring, and secure configuration so your teams can focus on building, not maintaining. Start here for actionable insights tailored for Azure cloud-native development.
questions:
  - q: What is Azure Kubernetes Service (AKS)?
    a: <p>Azure Kubernetes Service (AKS) is a managed Kubernetes service that simplifies the deployment, management, and operation of containerized applications using Kubernetes on Azure. It reduces the complexity and operational overhead by offloading much of that responsibility to Azure.</p>
  - q: How does AKS handle scaling?
    a: <p>AKS supports both manual and automatic scaling of nodes and pods. The cluster autoscaler can adjust the number of nodes based on resource requirements. In contrast, the horizontal pod autoscaler can scale the number of pods based on CPU utilization or other select metrics.</p>
  - q: How does Devtron enhance AKS management?
    a: <p>Devtron provides an intuitive interface for <a href="/blog/managing-kubernetes-resources-across-multiple-clusters/">managing AKS clusters</a>, enabling users to deploy applications, monitor performance, and handle rollbacks without deep Kubernetes expertise. It integrates seamlessly with AKS to streamline operations.</p>
  - q: What is the role of Azure Active Directory (AAD) in AKS?
    a: <p>AAD can be integrated with AKS to provide Kubernetes role-based access control (RBAC), allowing for fine-grained access management and enhanced security.</p>
  - q: Can I run Windows containers on AKS?
    a: <p>Yes, AKS supports Windows Server containers, allowing you to run both Linux and Windows applications in a single Kubernetes cluster.</p>
  - q: How does AKS ensure high availability?
    a: <p>AKS offers features like availability zones and node auto-repair to ensure high availability and resilience of applications.</p>
  - q: What monitoring tools are integrated with AKS?
    a: <p>AKS integrates with Azure Monitor and Azure Log Analytics to provide comprehensive monitoring and diagnostics for your Kubernetes clusters.</p>
  - q: How does Devtron support monitoring in AKS?
    a: <p>Devtron offers built-in dashboards and monitoring tools that provide real-time insights into application performance and cluster health within AKS.</p>
  - q: Is it possible to use custom domains with AKS?
    a: <p>Yes, you can configure custom domains for your applications running on AKS by setting up DNS records and using ingress controllers.</p>
---
