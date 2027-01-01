/*
  PORTFOLIO CONTENT — the single place to edit repeating content.
  ------------------------------------------------------------------
  Everything below is rendered into the page by main.js:
    site            contact details + links (blank values are never shown)
    capabilities    "Professional Life" card
    journey         timeline (last entry = highlighted "current" dot)
    skills          Skillset accordion cards
    developing      "Currently developing" card
    certifications  Holding / Scheduled / Planned columns
    projects        My Hands-on Labs cards
    sideHustles     Side Hustles cards

  RULES
  - Keep valid JavaScript: quotes around text, commas between items.
  - Do NOT edit index.html or styles.css just to add an item.
  - Dummy contact values still display, but the browser console (F12)
    prints a warning for each one still in use. Replace them before you publish.
*/
window.PORTFOLIO_CONTENT = {

  /* ── Contact + links ─────────────────────────────────────────────── */
  site: {
    resumeUrl: 'https://drive.google.com/file/d/1tRtel1afCEhCKqFVo9feQdVyaCzV7Kio/view?usp=sharing',   // Drive share link, "Anyone with the link — Viewer"
    phone: '+91 79959 55820',        // shown as typed; the tel: link uses digits only
    email: 'chrsnreddy.1807@gmail.com', // opens the visitor's mail app (mailto:)
    githubUrl: 'https://github.com/sainadhreddy07',
    linkedinUrl: 'https://www.linkedin.com/in/sainadha-reddy/',
    location: 'Ramachandrapuram, Andhra Pradesh, India',   // city level only
    // Location row opens a map pop-up. locationEmbedUrl = Google Maps > Share > Embed a map (the src of the iframe). locationUrl = the "Open in Google Maps" link.
    locationUrl: 'https://www.google.com/maps/place/Ramachandrapuram,+Andhra+Pradesh/@16.8451383,82.0090503,14z/data=!3m1!4b1!4m6!3m5!1s0x3a37920d6eebffe9:0xcdb6cf926f090b35!8m2!3d16.8324466!4d82.0347588!16s%2Fm%2F027hf5x',
    locationEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d30548.969540808823!2d82.00905032484923!3d16.845138272942844!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37920d6eebffe9%3A0xcdb6cf926f090b35!2sRamachandrapuram%2C%20Andhra%20Pradesh!5e0!3m2!1sen!2sin!4v1797042264122!5m2!1sen!2sin',
    contactFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSf3El3D1VEO6DxqJvUxHWTCX0ws04sei3zp-VvYbQn_gG8ppg/viewform?usp=header',
    contactFormFields: { name: 'entry.111', email: 'entry.222', org: 'entry.333', reason: 'entry.444', message: 'entry.555' },
    contactFormReasons: ['Job Opportunity', 'For Freelance Service', 'Collaboration', 'Questions', 'Something else']
  },

  /* ── Professional Life ───────────────────────────────────────────── */
  capabilities: {
    title: 'Infrastructure delivery and operational discipline',
    intro: 'My capabilities come from a mix of enterprise delivery work and independent hands-on practice, and they carry across cloud providers rather than any one environment.',
    items: [
      'Deploy and maintain cloud infrastructure resources, with the deepest working knowledge in Azure and growing hands-on practice in AWS and Google Cloud.',
      'Run structured change, incident, and service-request workflows end to end — raising, reviewing, approving, and documenting.',
      'Coordinate maintenance windows and operational changes against established processes, with attention to what could go wrong before it does.',
      'Apply that same structured instinct to Terraform and pipeline design: repeatable steps over one-off fixes.'
    ],
  },

  /* ── Journey (oldest → newest; keep the most current last) ───────── */
  journey: [
    {
      period: 'MAR 2022',
      title: 'Cloud fundamentals — Azure AZ-900',
      description: 'Established a foundation in cloud concepts, Azure services, identity, governance, and cloud architecture basics.'
    },
    {
      period: 'JUL 2022 – MAR 2023',
      title: 'Machine Learning & Python internship — Technical Hub',
      description: 'A 10-month internship during my final year of B.Tech, applying Python and cloud fundamentals to machine learning workflows alongside my academic project work.'
    },
    {
      period: 'FEB 2024',
      title: 'Networking foundation — Cisco CCNA',
      description: 'Built a structured base in routing, switching, IP connectivity, subnetting, and network operations.'
    },
    {
      period: 'ENTERPRISE IT',
      title: 'Cloud delivery support and ITSM operations',
      description: 'Gained experience in enterprise infrastructure support, Azure resource deployment activities, ServiceNow workflows, and controlled maintenance changes.'
    },
    {
      period: 'MULTI-CLOUD LABS',
      title: 'Terraform across Azure, AWS, and Google Cloud',
      description: 'Built and deployed provider-specific infrastructure stacks, modular configurations, remote state, and federated pipeline authentication.'
    },
    {
      period: 'AUTOMATION ENVIRONMENT',
      title: 'RHEL 10 self-hosted GitHub Actions runner',
      description: 'Set up a local Linux runner and installed Terraform and cloud CLIs to practise infrastructure deployment from a self-hosted environment.'
    },
    {
      period: 'DEC 2026',
      title: 'Infrastructure as Code — Terraform Associate',
      description: 'Validated Terraform fundamentals — providers, state, modules, and the plan / apply / destroy workflow — through HashiCorp’s Terraform Associate (004) certification.'
    },
    {
      period: 'CURRENT DIRECTION',
      title: 'Containers, orchestration, and scripting',
      description: 'Developing Docker, Kubernetes, and Python scripting skills while exploring deployment patterns across Jenkins and pipeline platforms.'
    }
  ],

  /* ── Skillset ────────────────────────────────────────────────────── */
  skills: [
    {
      title: 'Cloud platforms',
      blurb: 'Provider-specific services and infrastructure components.',
      items: [
        { name: 'Azure', text: 'Resource groups, VNets, subnets, NSGs, Linux VMs, Load Balancer, Storage Accounts and Blob containers, Key Vault, managed disks, snapshots, backup, RBAC, and Entra ID / OIDC authentication.' },
        { name: 'AWS', text: 'VPCs, public and private subnets, EC2, Application Load Balancers, NAT Gateways, S3, IAM roles and trust policies, OIDC federation, VPC peering, and SSM-managed instances.' },
        { name: 'Google Cloud', text: 'VPC networks, subnets, Compute Engine, Cloud Storage, service accounts, IAM permissions, Workload Identity Pools and Providers, and GCS remote state.' }
      ]
    },
    {
      title: 'Infrastructure as Code',
      blurb: 'Declarative infrastructure and reusable configuration.',
      items: [
        { name: 'Terraform', text: 'HCL, providers, version constraints, variables and tfvars, outputs, remote backends, state management, reusable and nested modules, plan / apply / destroy workflows, and configurable resource counts.' },
        { name: 'Configuration design', text: 'Provider-specific folder structures, shared input patterns, module boundaries for network / compute / security components, and separation of infrastructure code from pipeline configuration.' }
      ]
    },
    {
      title: 'CI/CD and source control',
      blurb: 'Automated infrastructure delivery and version management.',
      items: [
        { name: 'GitHub Actions', text: 'Workflow dispatch, reusable workflow calls, job dependencies, variables and secrets, OIDC permissions, plan artifacts, concurrency, and deployment / destroy operations.' },
        { name: 'Azure Pipelines', text: 'YAML pipelines, stages and jobs, parameters, variable groups, service connections, Terraform init / plan / apply, and multi-cloud pipeline orchestration.' },
        { name: 'Jenkins and Git', text: 'Jenkins pipeline execution, Jenkinsfiles, Git branching and commits, Azure Repos, and GitHub repositories.' }
      ]
    },
    {
      title: 'Identity and access',
      blurb: 'Federated workload identity and cloud permissions.',
      items: [
        { name: 'Azure', text: 'Microsoft Entra ID, Azure RBAC, workload identity federation, service principals, and federated service connections.' },
        { name: 'AWS', text: 'IAM users and roles, permission policies, trust relationships, OIDC identity providers, and role assumption for CI/CD workflows.' },
        { name: 'Google Cloud', text: 'IAM service accounts, roles and permissions, Workload Identity Pools and Providers, and federated access for deployment pipelines.' }
      ]
    },
    {
      title: 'Systems and networking',
      blurb: 'Linux environments and core networking concepts.',
      items: [
        { name: 'Linux and RHEL', text: 'RHEL 10, package management, services and systemd, shell usage, Git, Terraform CLI, Azure CLI, AWS CLI, Google Cloud CLI, and self-hosted runner administration.' },
        { name: 'Networking', text: 'TCP/IP, OSI model, IPv4 addressing, subnetting, VLANs, routing and switching, DNS, ARP, load balancing, and network security rules.' }
      ]
    }
  ],

  developing: {
    badge: 'Currently developing',
    blurb: 'What I’m actively building toward next.',
    // Each item becomes a dropdown: name on the button, text inside
    items: [
      { name: 'Docker', text: 'Container images and runtime workflows.' },
      { name: 'Kubernetes', text: 'Workloads, services, and orchestration patterns.' },
      { name: 'Python', text: 'Scripting infrastructure automation.' },
      { name: 'Jenkins', text: 'Exploring other deployment methods.' }
    ]
  },

  /* ── Certifications (state: holding | scheduled | planned) ───────── */
  certifications: [
    { state: 'Holding', items: [
      { name: 'HashiCorp Certified: Terraform Associate (004)', meta: 'HCTAO-004 · Dec 2026 to Dec 2028' },
      { name: 'Cisco Certified Network Associate', meta: 'CCNA · Feb 2024 to Feb 2027' },
      { name: 'Microsoft Certified: Azure Fundamentals', meta: 'AZ-900 · Mar 2022' }
    ]},
    // { state: 'Scheduled', items: [
    //   { name: 'HashiCorp Certified: Terraform Associate (004)', meta: 'Dec 2026', date: '2026-12-10' }   // date = exam day, 'YYYY-MM-DD'. Countdown (days) shows for Scheduled items only
    // ]},
    { state: 'Planned', items: [
      { name: 'Microsoft Certified: Azure Administrator', meta: 'AZ-104 · 2027' },
      { name: 'GitHub Actions', meta: 'GH-200 · 2027' },
      { name: 'AWS Certified Solutions Architect – Associate', meta: 'SAA-C03 · 2027' }
    ]}
  ],

  /* ── My Hands-on Labs ────────────────────────────────────────────── */
  labsNote: 'Hands-on infrastructure labs and implementation exercises, presented separately from professional experience.',
  projects: [
    {
      category: 'MULTI-REGION INFRASTRUCTURE · AWS',
      slug: 'multi-region',
      blurb: 'One Terraform regional module deployed to Mumbai and Singapore, with public and internal load balancers, private compute, VPC peering and keyless GitHub Actions deployment.',
      title: 'Two-Region AWS platform with Terraform and GitHub OIDC',
      summary: 'Built a two-Region AWS topology for Mumbai (ap-south-1) and Singapore (ap-southeast-1) from a single reusable Terraform regional module, instantiated twice through aliased providers. Each Region has its own VPC, public and private subnets across two Availability Zones, an internet-facing and an internal Application Load Balancer, and private EC2 nodes serving a small HTTP app with a /health endpoint. Deployment runs through GitHub Actions using IAM OIDC federation, so no long-lived AWS access key is stored.',
      points: [
        'Reused one regional module for both Regions through aliased AWS providers, and exposed capacity and cost as variables (instance_count_per_region, nat_per_az).',
        'Connected the Regions with cross-Region VPC peering: requester and accepter, DNS resolution over the peering, and private routes in both directions, switched by enable_cross_region_peering.',
        'Kept compute private and reached it through AWS Systems Manager Session Manager (instance profile with AmazonSSMManagedInstanceCore) instead of opening SSH.',
        'Secured remote state in S3 with versioning, server-side encryption, a public access block, a TLS-only bucket policy and native state locking.',
        'Added optional Route 53 latency or failover records, and documented availability exercises, an architecture write-up and a cost checklist, because NAT gateways and load balancers are billable.'
      ],
      tags: ['Terraform', 'AWS', 'Multi-region', 'VPC Peering', 'ALB', 'OIDC', 'S3 Remote State', 'GitHub Actions', 'Systems Manager'],
      link: 'https://github.com/sainadhreddy07/aws-multi-region-terraform-lab',
      linkLabel: 'View AWS multi-region repository',
      visual: 'multi-region',
      visualLabel: 'MUMBAI ↔ SINGAPORE · VARIABLE-DRIVEN TOPOLOGY'
    },
    {
      category: 'MULTI-REGION INFRASTRUCTURE · GOOGLE CLOUD',
      slug: 'gcp-multi-region',
      blurb: 'The same two-Region design on Google Cloud: separate VPCs, regional load balancers, Cloud NAT and keyless deployment through Workload Identity Federation.',
      title: 'Two-Region GCP platform with Workload Identity Federation',
      summary: 'Rebuilt the AWS lab design on Google Cloud for Mumbai (asia-south1) and Singapore (asia-southeast1) to compare the two platforms directly. GCP VPC networks are global, so the lab deliberately uses two separate custom-mode VPCs joined by VPC Network Peering, which keeps the same regional isolation model as AWS. Each Region has a managed instance group of two VMs, a regional external and a regional internal Application Load Balancer, and Cloud NAT. GitHub Actions authenticates through OIDC, Workload Identity Federation and service-account impersonation, so no service-account key is stored.',
      points: [
        'Worked through the main AWS and GCP networking difference, a global VPC against a regional one, and designed around it with two peered VPCs.',
        'Provisioned the proxy-only subnet that regional Application Load Balancers require, shared by the external and internal load balancers in each Region.',
        'Wrote firewall rules for load-balancer proxies, health checks, IAP-based SSH and private peer-to-peer traffic, and gave the VMs dedicated service accounts with no project roles at runtime.',
        'Stored state in a GCS bucket with object versioning and native locking, and bootstrapped the federation and state bucket with a one-time setup script.',
        'Documented resilience exercises (stopping an instance, isolating one Region), plus architecture, cost-control and troubleshooting notes.'
      ],
      tags: ['Terraform', 'GCP', 'Multi-region', 'Workload Identity Federation', 'Cloud NAT', 'VPC Peering', 'GCS Remote State', 'GitHub Actions'],
      link: 'https://github.com/sainadhreddy07/gcp-multi-region-terraform-lab',
      linkLabel: 'View GCP multi-region repository',
      visual: 'gcp-regions',
      visualLabel: 'MUMBAI ↔ SINGAPORE · KEYLESS GITHUB ACTIONS DEPLOYMENT'
    },
    {
      category: 'MULTI-CLOUD · GITHUB ACTIONS & AZURE PIPELINES',
      slug: 'modules',
      blurb: 'Equivalent load-balanced web stacks on Azure, AWS and Google Cloud, deployed by independent GitHub Actions workflows and a unified Azure DevOps pipeline.',
      title: 'Multi-cloud Terraform with GitHub Actions and Azure Pipelines',
      summary: 'Built the same pattern, a load-balanced Linux web backend, on Azure, AWS and Google Cloud, and deployed it with independent GitHub Actions workflows (plan, apply, destroy) and a unified Azure DevOps pipeline. Each cloud keeps its own remote state and authenticates through federated identity instead of stored keys. The repository maps each concept across the clouds, for example VNet, VPC and VPC network, or NSG, security group and firewall rule, and documents where the platforms genuinely differ.',
      points: [
        'Gave each cloud a stack of the same shape (network, security, compute and load-balancer modules) so the three can be compared like for like.',
        'Kept root configurations as wiring only, with environment values supplied as variables and no defaults hidden in the code.',
        'Made deployment an explicit manual choice: a normal git push does not deploy, because the lab creates billable resources.',
        'Used federated identity for every cloud: OIDC from GitHub Actions, and workload identity federation or OIDC service connections from Azure DevOps.',
        'Reused existing remote state backends (Azure Storage with Entra ID authentication, S3 with native locking, GCS) under separate state paths, so earlier labs were not overwritten.'
      ],
      tags: ['Terraform', 'Azure', 'AWS', 'GCP', 'Modules', 'GitHub Actions', 'Azure Pipelines', 'OIDC', 'Remote State'],
      link: 'https://github.com/sainadhreddy07/multi-cloud-terraform-lab-gha',
      linkLabel: 'View multi-cloud repository',
      visual: 'multi-cloud',
      visualLabel: 'ONE PIPELINE SET · THREE CLOUD PROVIDERS'
    },
    {
      category: 'MULTI-CLOUD · NESTED MODULES & TEMPLATED PIPELINES',
      slug: 'nested-modules',
      blurb: 'The multi-cloud build restructured into nested Terraform modules, with a cloud selector in GitHub Actions, Azure Pipelines stage templates and a self-hosted RHEL runner.',
      title: 'Multi-cloud with nested modules, templated pipelines and a self-hosted runner',
      summary: 'Extended the multi-cloud build into a deeper module hierarchy and rebuilt the pipelines around it. Every cloud stack has nested network, security, compute (Linux and Windows VM) and load-balancer modules, composed by a thin root configuration. GitHub Actions has per-cloud workflows plus a unified workflow with cloud and operation selectors that can also be called as a reusable workflow. Azure Pipelines uses one parent pipeline with a deploy toggle per cloud and one stage template per provider. A RHEL host was registered as a GitHub Actions self-hosted runner and an Azure DevOps agent for test jobs.',
      points: [
        'Organised each cloud stack into nested modules (network, security, compute/linux-vm and windows-vm, load-balancer) so one root file only wires components together.',
        'Built a unified GitHub Actions workflow with cloud (all, Azure, AWS, GCP) and operation (plan, apply, destroy) inputs, available through workflow_dispatch and as a reusable workflow through workflow_call.',
        'Added a concurrency group per cloud state, without cancelling a running job, so two runs cannot change the same Terraform state at the same time.',
        'Structured Azure Pipelines as a parent pipeline with boolean deploy parameters and a stage template per provider, driven by the same plan, apply and destroy operation.',
        'Ran test jobs on the self-hosted RHEL runner and Azure DevOps agent to confirm the host and the installed tooling (Terraform, Git, Azure CLI, AWS CLI, Google Cloud CLI).'
      ],
      tags: ['Terraform', 'Nested Modules', 'Azure', 'AWS', 'GCP', 'GitHub Actions', 'Azure Pipelines', 'Self-hosted runner', 'RHEL'],
      link: 'https://github.com/sainadhreddy07/multi-cloud-terraform-gha-nm',
      linkLabel: 'View nested-modules repository',
      visual: 'modules',
      visualLabel: 'NESTED MODULES · GITHUB ACTIONS + AZURE PIPELINES'
    }
  ],

  /* ── Side Hustles (status text is free; add `live: true` for a live product, `link` + `linkLabel` for a URL) ── */
  sideHustles: [
    {
      title: 'JARVIS — Personal AI Assistant',
      status: 'In development',
      // What it is · what it does · how it works
      description: 'A voice-first personal AI assistant that I run on my own machine. It listens for spoken commands, checks who is speaking, works out what I mean even when a command is vague or negated, and answers back in a custom voice. It is a Python application with a local-first pipeline: speech-to-text, voice verification, memory and context, decision engines linked by an event bus, and a locally run text-to-speech model. A private, long-running build rather than a published product.'
    },
    {
      title: 'Personal Goal Tracker',
      status: 'In development',
      // What it is · what it does · how it works
      description: 'An offline-first goal and habit tracker, built under the LivSahaj product name. It lets you set goals and track habits and daily progress entirely on your own device, with no account needed for the free tier. It is a single-page web app (one HTML file) with a service worker and web manifest so it can load without a connection, hosted on GitHub Pages.',
      link: 'https://sainadhreddy07.github.io/Goal-Tracker/app.html',
      linkLabel: 'Open the live demo'
    }
  ]
};
