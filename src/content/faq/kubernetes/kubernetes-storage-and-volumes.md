---
title: Kubernetes Storage and Volumes FAQ | Devtron
description: Curious about Kubernetes storage? This FAQ covers persistent volumes, storage classes, and how Devtron simplifies storage management across clusters.
label: Kubernetes storage and volumes
heading: 'Kubernetes Storage and Volumes: Frequently Asked Questions'
intro: Understanding Kubernetes storage is key to running stateful applications reliably. This FAQ breaks down how volumes work, what persistent storage really means, and how to handle dynamic provisioning. Devtron makes it simple to manage storage classes, PVCs, and multi-cloud volume strategies - all from a single dashboard.
questions:
  - q: What is Kubernetes storage?
    a: <p><a href="/blog/kubernetes-storage-made-easy-kubernetes-volumes-persistent-volumes/">Kubernetes storage</a> refers to the methods and resources used to persist data generated and consumed by containers in a Kubernetes cluster.</p>
  - q: What are persistent volumes in Kubernetes?
    a: <p>Persistent Volumes (PVs) are storage resources provisioned by an administrator or dynamically created, which pods can claim and use for persistent data storage.</p>
  - q: What is a Persistent Volume Claim (PVC)?
    a: <p>A PVC is a request for storage by a pod, specifying size and access modes, which binds to a suitable Persistent Volume.</p>
  - q: What types of storage classes are available in Kubernetes?
    a: <p>Storage classes define different types of storage, like SSDs, HDDs, or network-attached storage, with parameters for dynamic provisioning.</p>
  - q: How does Devtron assist with Kubernetes storage management?
    a: <p>Devtron integrates storage configuration directly into its deployment UI. Users can define and track PVCs, associate them with Helm charts, and manage storage across environments without editing YAML manually.</p>
  - q: Can Devtron help in visualizing PVC status and usage?
    a: <p>Yes. Devtron surfaces PVCs directly in the workload dashboard, letting teams observe volume binding, capacity usage, and related events within the same interface used for deployments.</p>
  - q: What are volume plugins in Kubernetes?
    a: <p>Volume plugins enable Kubernetes to interact with various storage systems such as NFS, iSCSI, AWS EBS, GCE Persistent Disk, and more.</p>
  - q: How do StatefulSets use storage in Kubernetes?
    a: <p>StatefulSets manage pods with persistent storage by using PVCs to maintain stable, unique storage for each pod instance.</p>
  - q: What is ephemeral storage in Kubernetes?
    a: <p>Ephemeral storage is temporary storage attached to a pod’s lifecycle, lost when the pod is terminated.</p>
  - q: How does Kubernetes handle volume mounting?
    a: <p>Kubernetes mounts volumes into containers at specified paths defined in pod configuration, allowing data persistence or sharing.</p>
  - q: What is the difference between volume and volume mount in Kubernetes?
    a: <p>Kubernetes "volumes" define the storage medium or source itself. Think of them as the actual hard drive or storage device. They can be local storage, cloud storage, or other types. On the other hand, "volumeMounts" dictate how these volumes are mounted within the containers in a pod</p>
---
