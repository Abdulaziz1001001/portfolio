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
  { id: 'automation', index: '04', title: 'Workflow optimization & automation', description: 'Map repetitive tasks and identify realistic opportunities for automation.', deliverables: ['Workflow mapping', 'Automation discovery', 'Feasibility & next steps'], icon: 'workflow' },
] as const;

export const capabilities = [
  { label: 'Business systems', items: ['ERP & HRMS', 'Requirements analysis', 'Workflow design', 'Role-based access', 'Process documentation'] },
  { label: 'Development', items: ['React', 'React Native', 'TypeScript', 'Express.js', 'REST APIs'] },
  { label: 'Data & delivery', items: ['SQL', 'PostgreSQL', 'Supabase', 'MongoDB Atlas', 'GitHub', 'Vercel', 'Render'] },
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
    src: '/portfolio-visuals/erp.png',
    alt: 'Illustrative ERP system map linking project delivery, procurement, operations, shared approvals and role-based access.',
    caption: 'I translate business requirements into modular ERP workflows that connect departments, approvals, and permissions.',
  },
  hrms: {
    id: 'hrms',
    title: 'Human Resources Management',
    src: '/portfolio-visuals/hrms.png',
    alt: 'Illustrative HRMS application with employee records, departments, profiles and access permissions.',
    caption: 'I contribute to developing structured employee management and administrative workflows.',
  },
  database: {
    id: 'database',
    title: 'Database Design & Reporting',
    src: '/portfolio-visuals/database.png',
    alt: 'Illustrative relational model linking projects, workflows, users and permissions to operational reporting.',
    caption: 'I design relational data models and SQL-driven structures that make operational information usable.',
  },
  procurement: {
    id: 'procurement',
    title: 'Project & Procurement Coordination',
    src: '/portfolio-visuals/procurement.png',
    alt: 'Illustrative project procurement process from request and review through sourcing and execution.',
    caption: 'I connect project requirements with procurement, supplier coordination, and approvals.',
  },
  workflow: {
    id: 'workflow',
    title: 'Workflow Optimization',
    src: '/portfolio-visuals/workflow.png',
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
    src: '/portfolio-visuals/n8n-research.png',
    alt: 'Source-derived n8n research workflow diagram with scheduling, research, validation and delivery nodes.',
    disclaimer: 'Reconstructed from n8n export · Not a live screenshot',
    width: 1680, height: 1050,
  },
  {
    id: 'n8n-social-video',
    title: 'Social Media Content Workflow',
    src: '/portfolio-visuals/n8n-social-video.png',
    alt: 'Source-derived n8n social media workflow diagram showing generation, review, approval and conditional publication.',
    disclaimer: 'Reconstructed from n8n export · Not a live screenshot',
    width: 1680, height: 1050,
  },
  approvedVisuals.workflow,
];
