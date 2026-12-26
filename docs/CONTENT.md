# Content

## Position

Devtron is the agentic DevOps platform for Kubernetes. Agents do the work of shipping and running applications, and people approve what matters. Say both halves: what the agents do, and where a person decides.

Readers are platform and DevOps engineers, their managers, and developers. Write as you would to a good engineer in another team.

## Voice

- Say what it does, in plain words. "Roll back a bad release" beats "accelerate recovery".
- Short sentences and active verbs. Sentence case in headings.
- Name the real thing: Argo CD, Helm chart, vCPU. Explain a term when a manager would not know it.
- No unproven superlatives. No "seamless", "unleash", "supercharge", "next-generation".
- Be fair in comparisons. Say what the other tool does well. It makes the rest believable.
- An action keeps its name: a button "Book a demo" leads to a page "Book a Devtron demo".

## Facts to keep straight

| Topic             | What we say                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plans             | Open source (free, any number of clusters). Freemium (free, one cluster, up to 50 vCPUs, 10 users, with Atlas and enterprise features). Enterprise (by total vCPUs, from $999 a month).                                                                                                                                                         |
| Open source       | CI/CD, GitOps and Helm management, under Apache 2.0. GitOps is included. Agents are not.                                                                                                                                                                                                                                                        |
| Policies          | Nine: deployment window, approval, vulnerability, image promotion, filter condition, lock configuration, plugin, tags, image digest. Never show approval alone.                                                                                                                                                                                 |
| Scanning          | Never name Trivy and Clair alone: customers can bring their own scanner. Trivy and Clair are built in, AWS Inspector is an integration. A customer’s own tool works for image scans, registered by a super-admin with help from support. Details: [documentation](https://docs.devtron.ai/docs/user-guide/integrations/vulnerability-scanning). |
| Agent permissions | Set per job: suggest only, ask first, go ahead. This is live.                                                                                                                                                                                                                                                                                   |
| Clusters          | Creates Amazon EKS clusters. Connects to existing clusters on any cloud or on-premises.                                                                                                                                                                                                                                                         |
| GitOps            | Uses Argo CD and Flux. Devtron is not a replacement for Argo CD.                                                                                                                                                                                                                                                                                |
| Atlas             | The AI SRE: investigates, finds the likely cause, prepares the fix. A person approves.                                                                                                                                                                                                                                                          |

Customer results come from published stories. Link the story. Do not round up.

## Search

Each page answers one search. Its words appear in the title, the H1 and the first paragraph, in a natural sentence. Questions at the end of a page are real questions people ask. Use `<Faq>`, which also writes the structured data.
