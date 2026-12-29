export const projects = [
  {
    id: 'erp',
    index: '01',
    label: 'BUSINESS SYSTEMS',
    title: 'Modular Contracting ERP',
    context: 'Connect departments while keeping approvals and handoffs visible.',
    contribution: 'Analyzed requirements and designed modular workflows for procurement, projects and role-based access.',
    approach: 'Defined shared and department-specific processes, data, approvals and permissions.',
    tags: ['ERP', 'Requirements', 'RBAC'],
  },
  {
    id: 'hrms',
    index: '02',
    label: 'ENTERPRISE APPLICATION',
    title: 'Human Resources Management System',
    context: 'Bring personnel and administrative processes into one web application.',
    contribution: 'Contributed to HRMS development, workflows, relational data and access control.',
    approach: 'Structured employee information and administrative tasks into application components.',
    tags: ['HRMS', 'SQL', 'Web applications'],
  },
] as const;

export const services = [
  { id: 'erp-hrms', index: '01', title: 'ERP & HRMS systems', description: 'Turn business requirements into practical enterprise workflows.', deliverables: ['Requirements & module planning', 'Approvals & access design', 'ERP / HRMS application development'], icon: 'layers' },
  { id: 'web-app', index: '02', title: 'Web application development', description: 'Build usable, responsive applications for ideas or internal processes.', deliverables: ['Responsive interfaces', 'Application features & API integration', 'Technical implementation'], icon: 'code' },
  { id: 'database', index: '03', title: 'Databases & reporting', description: 'Structure operational data for easier maintenance, reporting and decisions.', deliverables: ['Relational database design', 'Data models & SQL', 'Reporting requirements & integration'], icon: 'database' },
  { id: 'automation', index: '04', title: 'AI Agent & Workflow Automation', description: 'Design tailored AI agent workflows that connect tools, people and business processes.', deliverables: ['Agent roles & workflow design', 'n8n, API & data integration', 'Approval gates & verification'], icon: 'workflow' },
] as const;

export const capabilities = [
  { label: 'Business systems', items: ['ERP & HRMS', 'Requirements analysis', 'Workflow design', 'Role-based access', 'Process documentation'] },
  { label: 'Development', items: ['React', 'React Native', 'TypeScript', 'Express.js', 'REST APIs'] },
  { label: 'Data & delivery', items: ['SQL', 'PostgreSQL', 'Supabase', 'MongoDB Atlas', 'GitHub', 'Vercel', 'Render', 'n8n'] },
] as const;

export const agentCapabilities = [
  { index: '01', title: 'Agent Architecture', description: 'Define each agent’s purpose, role, inputs, decision boundaries and expected output around a business operation or project.' },
  { index: '02', title: 'Integration', description: 'Connect n8n workflows, APIs and data sources so information and tasks move between the tools a team uses.' },
  { index: '03', title: 'Orchestration', description: 'Coordinate agents and workflow steps, delegate tasks, manage dependencies and collect results for review.' },
  { index: '04', title: 'Governance', description: 'Set role-based scope, human approval gates, verification checks and clear activity records before consequential actions.' },
] as const;

export type PortfolioVisual = {
  id: string;
  title: string;
  src: string;
  alt: string;
  caption?: string;
  disclaimer?: string;
  width?: number;
  height?: number;
};

export const approvedVisuals: Record<'erp' | 'hrms' | 'database' | 'procurement' | 'workflow', PortfolioVisual> = {
  erp: {
    id: 'erp',
    title: 'Modular Contracting ERP',
    src: '/portfolio-visuals/erp.webp',
    alt: 'Illustrative ERP system map linking project delivery, procurement, operations, shared approvals and role-based access.',
    caption: 'I translate business requirements into modular ERP workflows that connect departments, approvals, and permissions.',
  },
  hrms: {
    id: 'hrms',
    title: 'Human Resources Management',
    src: '/portfolio-visuals/hrms.webp',
    alt: 'Illustrative HRMS application with employee records, departments, profiles and access permissions.',
    caption: 'I contribute to developing structured employee management and administrative workflows.',
  },
  database: {
    id: 'database',
    title: 'Database Design & Reporting',
    src: '/portfolio-visuals/database.webp',
    alt: 'Illustrative relational model linking projects, workflows, users and permissions to operational reporting.',
    caption: 'I design relational data models and SQL-driven structures that make operational information usable.',
  },
  procurement: {
    id: 'procurement',
    title: 'Project & Procurement Coordination',
    src: '/portfolio-visuals/procurement.webp',
    alt: 'Illustrative project procurement process from request and review through sourcing and execution.',
    caption: 'I connect project requirements with procurement, supplier coordination, and approvals.',
  },
  workflow: {
    id: 'workflow',
    title: 'Workflow Optimization',
    src: '/portfolio-visuals/workflow.webp',
    alt: 'Illustrative comparison of a manual workflow and a proposed optimized process with human review.',
    caption: 'I map repetitive processes and explore practical automation opportunities.',
  },
};

// Only sanitized source-derived visualizations are shown. No workflow execution,
// live account content, IDs, source files or credentials are exposed by the page.
export const automationVisuals: PortfolioVisual[] = [
  {
    id: 'n8n-research',
    title: 'AI Research & Topic Engine',
    caption: 'An example of scheduling, research, validation and organized output in an independent workflow.',
    src: '/portfolio-visuals/n8n-research.webp',
    alt: 'Source-derived n8n research workflow diagram with scheduling, research, validation and delivery nodes.',
    disclaimer: 'Source-reconstructed n8n workflow',
    width: 1680, height: 1050,
  },
  {
    id: 'n8n-social-video',
    title: 'Social Media Content Workflow',
    caption: 'An example of separating content preparation from human approval and conditional publishing.',
    src: '/portfolio-visuals/n8n-social-video.webp',
    alt: 'Source-derived n8n social media workflow diagram showing generation, review, approval and conditional publication.',
    disclaimer: 'Source-reconstructed n8n workflow',
    width: 1680, height: 1050,
  },
  approvedVisuals.workflow,
];
