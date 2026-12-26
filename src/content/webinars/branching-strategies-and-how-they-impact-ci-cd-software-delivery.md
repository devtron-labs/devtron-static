---
title: Branching Strategies and CI/CD, on-demand webinar | Devtron
description: 'On-demand webinar: how Git branching strategies affect CI/CD, which one suits your team, and how to keep releases moving on Kubernetes.'
heading: Branching Strategies and How They Impact CI CD Software Delivery
order: 11
cover: /library/Alw555gcj4M5vuosPfIxqAbo.webp
vimeo: '928077334'
uploaded: '2024-03-27'
speakers:
  - name: Prashant Ghildiyal
    photo: /library/w6co2Kpcjh7V6TSNDpuE469Y34.webp
    role: Co-Founder, Devtron Inc.
    bio: Prashant Ghildiyal is a Co-Founder and maintainer of an open-source project Devtron, a comprehensive DevOps platform for Kubernetes. With 18+ years of hands-on experience across AI/ML, DevOps, QA, Full Stack WebDev, and Data Science; he has a deep practitioner understanding of technology and a unique perspective that makes Devtron unique in its ability to foster collaboration between developers and DevOps across organizations irrespective of their scale and size.
  - name: Jim Hirschauer
    photo: /library/ZqkkDI8GSNsiHea8JmrN1vZa3TY.webp
    role: VP Marketing, Devtron Inc.
    bio: Jim Hirschauer is the Vice President of Marketing at Devtron, where he focuses on building dynamic marketing campaigns that align with the company’s innovative vision. Jim is also known for his work as a podcast host where he engages with industry experts on topics related to software delivery and DevOps practices
---

In this insightful webinar, Devtron’s CEO and Co-founder Prashant walks us through different branching strategies and their crucial relationship with CI/CD pipelines. The presentation progresses from basic approaches to more sophisticated strategies, helping teams understand which approach best suits their needs. The discussion includes practical demonstrations using DevTron’s platform, showing how these strategies can be implemented in real-world scenarios.

## Key Takeaways

- ⛔ **The "Must Avoid" Strategy** Direct deployment from feature branches to production is strongly discouraged, even for small startups. While some early-stage companies might use this approach, it leads to poor version control, accidental feature reversals, and tracking difficulties.
- ✅ **The GitHub Flow Approach** A recommended strategy for small teams with quick development cycles. It centers around a main/master branch as the sole source for production deployments, with feature branches merging back after thorough testing. This approach requires maintaining an unblocked main branch and high confidence in code quality.
- 🔄 **The Integration Branch Evolution** Building on the previous strategy, this approach introduces temporary integration branches where multiple features can be combined and tested together before merging into the main. While it offers better feature coordination, it requires careful management of branch lifecycles and dependencies.
- 🌳 **The Two-Branch Strategy** The most comprehensive approach, featuring two long-living branches (main and develop) plus temporary branches for features and releases. This strategy excels at handling multiple production versions and is particularly useful for teams serving different customer versions or conducting A/B testing.
- ⚡ **Pipeline Integration Best Practices** Success depends on aligning your CI/CD pipeline with your chosen branching strategy. This includes setting up preview environments, automated builds, proper environment mapping, and implementing security and quality checks at appropriate stages.These strategies have been demonstrated live using the Devtron platform, showing how modern tools can help implement these patterns effectively while maintaining code quality and deployment stability.
