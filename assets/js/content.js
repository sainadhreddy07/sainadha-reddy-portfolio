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
    resumeUrl: 'https://drive.google.com/file/d/1w1_yQLLUUKHrSy_W7eaLUkH7_18HNkog/view?usp=sharing',   // Drive share link, "Anyone with the link — Viewer"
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
      { name: 'Microsoft Certified: Azure Fundamentals', meta: 'AZ-900 · Mar 2022' },
      { name: 'Cisco Certified Network Associate', meta: 'CCNA · Feb 2024 to Feb 2027' },
      { name: 'HashiCorp Certified: Terraform Associate (004)', meta: 'HCTAO-004 · Dec 2026 to Dec 2028' }
    ]},
    // { state: 'Scheduled', items: [
    //   { name: 'HashiCorp Certified: Terraform Associate (004)', meta: 'Dec 2026', date: '2026-12-10' }   // date = exam day, 'YYYY-MM-DD'. Countdown (days) shows for Scheduled items only
    // ]},
    { state: 'Planned', items: [
      { name: 'Microsoft Certified: Azure Administrator', meta: 'AZ-104 · 2027' },
      { name: 'AWS Certified Solutions Architect – Associate', meta: 'SAA-C03 · 2027' }
    ]}
  ],

  /* ── My Hands-on Labs ────────────────────────────────────────────── */
  labsNote: 'Hands-on infrastructure labs and implementation exercises, presented separately from professional experience.',
  projects: [
    {
      category: 'MULTI-CLOUD INFRASTRUCTURE',
      slug: 'multi-cloud',
      blurb: 'A common Terraform foundation across Azure, AWS and Google Cloud, with separate state per cloud and plan/apply run through Azure Pipelines.',
      title: 'General multi-cloud infrastructure provisioning',
      summary: 'Built a common multi-cloud infrastructure foundation across Azure, AWS, and Google Cloud, starting with an Azure DevOps pipeline and provider-specific Terraform state. The wider lab work was also exercised through GitHub Actions and Jenkins deployment workflows, using federated identity for cloud access.',
      points: [
        'Separated cloud-specific Terraform stacks and state backends.',
        'Connected Azure Resource Manager, AWS OIDC, and GCP Workload Identity Federation for pipeline authentication.',
        'Ran plan and apply operations through Azure Pipelines, with related deployment workflow practice in GitHub Actions and Jenkins.'
      ],
      tags: ['Terraform', 'Azure', 'AWS', 'GCP', 'Remote State', 'GitHub Actions', 'Azure Pipelines', 'Jenkins'],
      link: 'https://github.com/sainadhreddy07/multi-cloud-infra-deployment',
      linkLabel: 'View multi-cloud pipeline repository',
      visual: 'multi-cloud',
      visualLabel: 'ONE PIPELINE · THREE CLOUD PROVIDERS'
    },
    {
      category: 'MODULAR INFRASTRUCTURE AS CODE',
      slug: 'modules',
      blurb: 'The multi-cloud build refactored into reusable Terraform modules, with remote state and federated access on all three clouds.',
      title: 'Multi-cloud infrastructure provisioning at modular level',
      summary: 'Refined the multi-cloud build into reusable Terraform components and provider-specific stacks. The Azure configuration separates networking, security, compute, and load-balancer concerns into modules, while the three cloud deployments use remote state and federated access patterns.',
      points: [
        'Organized infrastructure into reusable modules instead of keeping the full build in one root configuration.',
        'Applied consistent Terraform patterns for variables, outputs, provider configuration, and remote state.',
        'Used independent GitHub Actions workflows to plan, apply, and destroy provider stacks, alongside related Azure Pipelines and Jenkins workflow practice.'
      ],
      tags: ['Terraform', 'Azure', 'AWS', 'GCP', 'Modules', 'Remote State', 'GitHub Actions', 'Azure Pipelines', 'Jenkins'],
      link: 'https://github.com/sainadhreddy07/multi-cloud-terraform-lab-gha',
      linkLabel: 'View modular Terraform repository',
      visual: 'modules',
      visualLabel: 'REUSABLE MODULES · PROVIDER-SPECIFIC STACKS'
    },
    {
      category: 'SELF-HOSTED AUTOMATION ENVIRONMENT',
      slug: 'runner',
      blurb: 'A RHEL 10 host set up as a GitHub Actions self-hosted runner, with Terraform and the Azure, AWS and Google Cloud CLIs installed.',
      title: 'RHEL 10 self-hosted runner for infrastructure deployment',
      summary: 'Prepared a RHEL 10 host as a local automation environment, registered it successfully as a GitHub Actions self-hosted runner, and installed Terraform and the Azure, AWS, and Google Cloud command-line tools. The setup supports hands-on work with self-hosted execution and cloud deployment workflows.',
      points: [
        'Installed and verified Git, Terraform, Azure CLI, AWS CLI, and Google Cloud CLI.',
        'Configured the GitHub Actions runner service and confirmed the runner became available to workflows.',
        'Worked through the Azure Pipelines self-hosted agent setup as a parallel deployment approach.'
      ],
      tags: ['RHEL 10', 'Terraform', 'Azure', 'AWS', 'GCP', 'Remote State', 'GitHub Actions', 'Azure Pipelines', 'Jenkins'],
      link: 'https://github.com/sainadhreddy07',
      linkLabel: 'View related work on GitHub',
      visual: 'runner',
      visualLabel: 'RHEL 10 · LOCAL RUNNER · CLOUD TOOLING'
    },
    {
      category: 'CROSS-LAB · ENTERPRISE-STYLE ARCHITECTURE PATTERN',
      slug: 'multi-region',
      blurb: 'Reusable GitHub Actions workflows plus an AWS multi-region Terraform build for Mumbai and Singapore, with variable-driven capacity.',
      title: 'Reusable workflows with variable-driven multi-region capacity',
      summary: 'This architecture pattern brings together two implemented parts of the lab journey: reusable GitHub Actions workflow entry points for Azure, AWS, and GCP, and an AWS multi-region Terraform build using a shared regional module for Mumbai and Singapore. The regional topology accepts variable-driven instance counts, NAT Gateway placement, and optional cross-region peering. These are related hands-on implementations, not a single production deployment.',
      points: [
        'Used workflow_call and workflow_dispatch entry points in the multi-cloud Terraform workflows.',
        'Reused one regional module across two AWS provider configurations and regions.',
        'Controlled application capacity with instance_count_per_region and NAT placement with nat_per_az.',
        'Added optional VPC peering and private routes, with optional Route 53 latency or failover records.',
        'Used OIDC authentication and remote state for cloud deployment workflows; the RHEL 10 runner is documented as a separate execution-environment build.'
      ],
      tags: ['RHEL 10', 'Terraform', 'Azure', 'AWS', 'GCP', 'Remote State', 'GitHub Actions', 'Azure Pipelines', 'Jenkins', 'Multi-region'],
      link: 'https://github.com/sainadhreddy07/aws-multi-region-terraform-lab',
      linkLabel: 'View AWS multi-region implementation',
      relatedLinks: [
        { url: 'https://github.com/sainadhreddy07/multi-cloud-terraform-lab-gha', label: 'Reusable multi-cloud workflows' },
        { url: 'https://github.com/sainadhreddy07/multi-cloud-infra-deployment', label: 'Azure Pipelines multi-cloud base' }
      ],
      visual: 'multi-region',
      visualLabel: 'MUMBAI ↔ SINGAPORE · VARIABLE-DRIVEN TOPOLOGY'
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
      description: 'An offline-first goal and habit tracker, built under the LivSahaj product name. It lets you set goals and track habits and daily progress entirely on your own device, with no account needed for the free tier. It is a single-page web app (one HTML file) with a service worker and web manifest so it can load without a connection, hosted on GitHub Pages.'
    }
  ]
};
