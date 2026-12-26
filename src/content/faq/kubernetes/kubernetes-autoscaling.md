---
title: Kubernetes Autoscaling FAQ | Devtron
description: Confused about autoscaling in Kubernetes? This FAQ covers HPA, VPA, cluster autoscalers and how Devtron helps you scale smartly and efficiently.
label: Kubernetes autoscaling
heading: 'Kubernetes Autoscaling: Frequently Asked Questions'
intro: Autoscaling is a key part of running Kubernetes efficiently but setting it up can be tricky. In this FAQ, we break down Horizontal Pod Autoscaler (HPA), Vertical Pod Autoscaler (VPA), and cluster-level scaling. With Devtron, you can monitor workloads in real-time and automate scaling decisions to balance performance and cost.
questions:
  - q: What is autoscaling in Kubernetes?
    a: <p>Autoscaling in Kubernetes automatically adjusts the number of pods or nodes based on resource usage or custom metrics to ensure optimal performance and cost-efficiency.</p>
  - q: What are the types of autoscaling in Kubernetes?
    a: '<p>Kubernetes supports Horizontal Pod Autoscaler (HPA), Vertical Pod Autoscaler (VPA), and Cluster Autoscaler (CA).</p><p>Learn more about: <a href="/blog/how-to-scale-your-application-in-kubernetes/">Types of Autoscaling</a></p>'
  - q: What is Horizontal Pod Autoscaler (HPA)?
    a: <p>HPA automatically scales the number of pods in a deployment based on observed CPU/memory usage or custom metrics.</p>
  - q: What is Vertical Pod Autoscaler (VPA)?
    a: <p>VPA automatically adjusts the CPU and memory requests/limits of containers based on usage patterns.</p>
  - q: What is Cluster Autoscaler?
    a: <p>Cluster Autoscaler adds or removes nodes in a Kubernetes cluster depending on pending pods and underutilized nodes.</p>
  - q: How do platforms like Devtron simplify autoscaling configuration?
    a: <p>Tools like Devtron provide a graphical interface to configure HPA, VPA, and time-based scaling policies—removing the need to manually edit YAML files and offering centralized monitoring of scaling behavior.</p>
  - q: How do you configure autoscaling in Kubernetes?
    a: <p>You can define autoscalers using manifests or kubectl commands by setting target thresholds (e.g., CPU ≥ 80%) and specifying min/max replica counts.</p>
  - q: Can you autoscale based on custom metrics?
    a: <p>Yes, using custom metrics from tools like Prometheus via the Prometheus Adapter, Kubernetes can autoscale based on application-specific or business-related indicators.</p>
  - q: What is time-based autoscaling in Kubernetes?
    a: <p><a href="/blog/time-based-scaling-for-kubernetes-deployments/">Time-based autoscaling</a> adjusts resources based on fixed schedules, ideal for predictable workloads like office-hour surges.</p>
  - q: How do platforms like Devtron enhance time-based autoscaling?
    a: <p>Devtron supports time-based autoscaling policies through an easy-to-use interface, helping users manage scaling schedules without scripting or cron-based workarounds.</p>
---
