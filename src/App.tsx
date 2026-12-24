import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { agentCapabilities, approvedVisuals, automationVisuals, capabilities, projects, services, type PortfolioVisual } from './content';
import ParticlesBackground from './components/ui/ParticlesBackground';
import { buildDraft, isCompleteInquiry, publicContact, serviceOptions, type Inquiry } from './lib/inquiry';

const navigation = [
  ['#projects', 'Projects'],
  ['#automation', 'AI & Automation'],
  ['#services', 'Services'],
  ['#experience', 'Experience'],
  ['#contact', 'Contact'],
] as const;

type IconName = 'arrow' | 'up-right' | 'layers' | 'code' | 'database' | 'workflow' | 'mail' | 'linkedin' | 'message' | 'check';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></>,
    'up-right': <><path d="M6 18 18 6"/><path d="M7 6h11v11"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/></>,
    database: <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v7c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12v7c0 1.7 4 3 9 3s9-1.3 9-3v-7"/></>,
    workflow: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6.5h4a4 4 0 0 1 4 4V14M6.5 10v4a4 4 0 0 0 4 4H14"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    linkedin: <><path d="M16 8a5 5 0 0 1 5 5v8h-4v-7a2 2 0 0 0-4 0v7H9V9h4v2"/><path d="M3 9h4v12H3z"/><circle cx="5" cy="4" r="2"/></>,
    message: <path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.8-5.3A8.5 8.5 0 1 1 20.5 11.5Z"/>,
    check: <path d="m5 12 4 4L19 6"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function SectionHeading({ number, eyebrow, title, description }: { number: string; eyebrow: string; title: string; description: string }) {
  return <div className="section-heading">
    <div><p className="eyebrow"><span>{number}</span> {eyebrow}</p><h2>{title}</h2></div>
    {description && <p className="section-intro">{description}</p>}
  </div>;
}

function WorkIllustration({ visual, onOpen }: { visual: PortfolioVisual; onOpen: (visual: PortfolioVisual, trigger: HTMLButtonElement) => void }) {
  return <figure className="work-illustration">
    <button type="button" className="illustration-button" aria-label={`Enlarge ${visual.title} illustration`} onClick={event => onOpen(visual, event.currentTarget)}>
      <img src={visual.src} alt={visual.alt} width={visual.width ?? 1440} height={visual.height ?? 960} loading="lazy" decoding="async"/>
      <span className="illustration-enlarge"><Icon name="up-right" size={15}/> View illustration</span>
    </button>
    <figcaption className="illustration-caption">
      <span className="illustration-disclaimer">{visual.disclaimer ?? "Illustrative concept · Not a production screenshot"}</span>
      {visual.caption && <p>{visual.caption}</p>}
    </figcaption>
  </figure>;
}

function IllustrationDialog({ visual, onClose }: { visual: PortfolioVisual; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    closeRef.current?.focus();
  }, []);
  return <dialog ref={ref} className="illustration-dialog" aria-labelledby="illustration-dialog-title" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}>
    <div className="dialog-content">
      <div className="dialog-heading"><div><p className="small-label">{visual.disclaimer ?? "Illustrative concept · Not a production screenshot"}</p><h2 id="illustration-dialog-title">{visual.title}</h2></div>
        <button ref={closeRef} type="button" className="dialog-close" aria-label="Close illustration" onClick={() => ref.current?.close()}>×</button>
      </div>
      <div className="dialog-tools"><button type="button" className="button button-secondary button-small" aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>{zoomed ? 'Fit to screen' : 'Zoom in'}</button><span>{zoomed ? 'Scroll to explore the full-size image.' : 'Expand to read the diagram details.'}</span></div>
      <div className={`dialog-image-scroll ${zoomed ? 'dialog-image-zoomed' : ''}`} tabIndex={0} aria-label="Illustration image">
        <img src={visual.src} alt={visual.alt} width={visual.width ?? 1440} height={visual.height ?? 960}/>
      </div>
      {visual.caption && <p className="dialog-caption">{visual.caption}</p>}
    </div>
  </dialog>;
}

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  return <header className="site-header">
    <div className="nav-shell page-width">
      <a className="wordmark" href="#home" aria-label="Abdulaziz Alikah, home">
        <span className="wordmark-icon">AA<span>.</span></span><span className="wordmark-name">Abdulaziz Alikah</span>
      </a>
      <button ref={menuRef} type="button" className="menu-toggle" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} aria-controls="site-navigation" onClick={() => setMobileOpen(open => !open)}>
        <span/><span/><span/>
      </button>
      <nav className={`navigation ${mobileOpen ? 'navigation-open' : ''}`} id="site-navigation" aria-label="Main navigation" onKeyDown={(event) => { if (event.key === 'Escape' && mobileOpen) { setMobileOpen(false); menuRef.current?.focus(); } }}>
        {navigation.map(([href, label]) => <a href={href} key={href} onClick={() => setMobileOpen(false)}>{label}</a>)}
        <a className="button button-small button-primary" href="#contact" onClick={() => setMobileOpen(false)}>Request a service <Icon name="up-right" size={15}/></a>
      </nav>
    </div>
  </header>;
}

function Contact({ service, onServiceChange }: { service: string; onServiceChange: (service: string) => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const input: Inquiry = { name, email, details, service };
  const draft = buildDraft(input);
  function handleDraft(event: MouseEvent<HTMLAnchorElement>) {
    const nameField = formRef.current?.elements.namedItem('name') as HTMLInputElement | null;
    const detailsField = formRef.current?.elements.namedItem('details') as HTMLTextAreaElement | null;
    nameField?.setCustomValidity(name.trim() ? '' : 'Please enter your name.');
    detailsField?.setCustomValidity(details.trim() ? '' : 'Please describe your project.');
    if (!formRef.current?.reportValidity() || !isCompleteInquiry(input)) event.preventDefault();
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Enter in a form field never sends or stores visitor information.
    if (isCompleteInquiry(input)) document.getElementById('open-email-draft')?.focus();
  }
  return <section id="contact" tabIndex={-1} className="section contact-section">
    <div className="page-width">
      <SectionHeading number="06" eyebrow="LET'S CONNECT" title="Let's discuss your project." description="Have a project or professional opportunity in mind? Tell me what you need." />
      <div className="contact-grid">
        <div className="contact-details">
          <p className="small-label">DIRECT CHANNELS</p>
          <a className="contact-link" href={`mailto:${publicContact.email}`}><span className="contact-icon"><Icon name="mail"/></span><span><strong>Email</strong><small>{publicContact.email}</small></span><Icon name="up-right" size={17}/></a>
          <a className="contact-link" href={publicContact.linkedin} target="_blank" rel="noopener noreferrer"><span className="contact-icon"><Icon name="linkedin"/></span><span><strong>LinkedIn</strong><small>Connect professionally</small></span><Icon name="up-right" size={17}/></a>
          <a className="contact-link" href={`https://wa.me/${publicContact.whatsapp}`} target="_blank" rel="noopener noreferrer"><span className="contact-icon"><Icon name="message"/></span><span><strong>WhatsApp</strong><small>Start a conversation</small></span><Icon name="up-right" size={17}/></a>
          <p className="location"><span className="status-dot"/> Based in Riyadh, Saudi Arabia · Arabic & English</p>
        </div>
        <form ref={formRef} className="inquiry-form" onSubmit={handleSubmit} aria-describedby="form-note">
          <p className="small-label">REQUEST A SERVICE</p><h3>Tell me what you need.</h3>
          <label htmlFor="service-choice">Service</label>
          <select id="service-choice" value={service} onChange={event => onServiceChange(event.target.value)}>{serviceOptions.map(option => <option value={option.id} key={option.id}>{option.label}</option>)}</select>
          <div className="form-row">
            <div><label htmlFor="contact-name">Your name <span>*</span></label><input required id="contact-name" name="name" autoComplete="name" value={name} onChange={event => { event.target.setCustomValidity(''); setName(event.target.value); }} placeholder="Name or company" maxLength={100}/></div>
            <div><label htmlFor="contact-email">Email <span>(optional)</span></label><input id="contact-email" name="email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254}/></div>
          </div>
          <label htmlFor="contact-details">Project details <span>*</span></label>
          <textarea required id="contact-details" name="details" value={details} onChange={event => { event.target.setCustomValidity(''); setDetails(event.target.value); }} placeholder="What are you building or improving? Share your goals and a brief overview." rows={5} maxLength={1800}/>
          <div className="draft-buttons">
            <a id="open-email-draft" className="button button-primary" href={draft.email} onClick={handleDraft}><Icon name="mail" size={18}/> Open email draft</a>
            <a className="button button-secondary" href={draft.whatsapp} target="_blank" rel="noopener noreferrer" onClick={handleDraft}><Icon name="message" size={18}/> Open WhatsApp draft</a>
          </div>
          <p id="form-note" className="form-note">Your chosen app opens the draft for you to review and send. Nothing is sent automatically or stored on this website. Please avoid confidential information.</p>
        </form>
      </div>
    </div>
  </section>;
}

export default function App() {
  const [service, setService] = useState('general');
  const [activeVisual, setActiveVisual] = useState<PortfolioVisual | null>(null);
  const lastVisualTrigger = useRef<HTMLButtonElement | null>(null);
  function openVisual(visual: PortfolioVisual, trigger: HTMLButtonElement) {
    lastVisualTrigger.current = trigger; setActiveVisual(visual);
  }
  function closeVisual() {
    setActiveVisual(null); lastVisualTrigger.current?.focus();
  }
  function chooseService(id: string) { setService(id); }
  return <div className="site">
    <ParticlesBackground/>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header/>
    <main id="main-content" tabIndex={-1}>
      <section id="home" tabIndex={-1} className="hero page-width">
        <div className="hero-main">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="status-dot"/> SOFTWARE ENGINEER · AI AGENT ORCHESTRATION</p>
            <p className="hero-name">Hi, I'm Abdulaziz Alikah.</p>
            <h1>Practical software.<br/> <em>Better business.</em></h1>
            <p className="hero-description">I build practical digital systems and connect AI agents, data and workflows to the way teams operate.</p>
            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">Explore my work <Icon name="arrow"/></a>
              <a href="#contact" className="button button-secondary" onClick={() => chooseService('general')}>Request a service <Icon name="up-right"/></a>
            </div>
          </div>
          <aside className="hero-visual" aria-label="Professional focus">
            <div className="hero-visual-head"><span className="small-label">PROFESSIONAL FOCUS</span><span className="signal"><i/><i/><i/></span></div>
            <div className="hero-visual-center portrait-center">
              <div className="portrait-matte"><img src="/abdulaziz-portrait.webp" alt="Abdulaziz Alikah, wearing a white thobe and red shemagh" width={720} height={863} decoding="async" fetchPriority="high" /></div>
              <p className="portrait-name">ABDULAZIZ ALIKAH</p>
              <span className="visual-code">SYSTEMS / AGENTS / OPERATIONS</span>
            </div>
            <div className="focus-list"><div><span>01</span><strong>Enterprise systems</strong><Icon name="layers"/></div><div><span>02</span><strong>Application development</strong><Icon name="code"/></div><div><span>03</span><strong>AI agents & automation</strong><Icon name="workflow"/></div></div>
            <div className="hero-visual-foot"><span>RIYADH, SAUDI ARABIA</span><span>EN / AR</span></div>
          </aside>
        </div>
        <div className="hero-credentials"><span><strong>Professional role</strong>Software Engineer</span><span><strong>Education</strong>King Saud University · Diploma, 2026</span><span><strong>Focus</strong>Enterprise systems · AI agents · Automation</span></div>
      </section>

      <section id="projects" tabIndex={-1} className="section page-width">
        <SectionHeading number="01" eyebrow="SELECTED WORK" title="Projects & systems." description="Selected enterprise systems and development work, with the problem, my contribution and the technical approach." />
        <div className="projects-grid">
          {projects.map(project => <article className="project-card" key={project.id}>
            <WorkIllustration visual={approvedVisuals[project.id]} onOpen={openVisual}/>
            <div className="project-body">
              <p className="small-label project-label"><span>{project.index}</span>{project.label}</p>
              <h3>{project.title}</h3>
              <dl><div><dt>Problem</dt><dd>{project.context}</dd></div><div><dt>My contribution</dt><dd>{project.contribution}</dd></div><div><dt>Approach</dt><dd>{project.approach}</dd></div></dl>
              <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            </div>
          </article>)}
        </div>
        <div className="illustration-gallery-heading">
          <h3>More capability illustrations</h3>
          <p>Explore how I approach data and procurement. These are illustrative concepts, not production screenshots.</p>
        </div>
        <div className="illustration-gallery">
          {[approvedVisuals.database, approvedVisuals.procurement].map(visual =>
            <article className="gallery-card" key={visual.id}>
              <h4>{visual.title}</h4>
              <WorkIllustration visual={visual} onOpen={openVisual}/>
            </article>
          )}
        </div>
      </section>

      <section id="automation" tabIndex={-1} className="section section-tint automation-section">
        <div className="page-width">
          <SectionHeading number="02" eyebrow="INDEPENDENT PERSONAL PRACTICE" title="Agentic Systems & Automation" description="I design, connect, manage and guide AI agents around the needs of business operations and projects. This is an independent area of practice, separate from my current employment."/>
          <div className="agent-capability-grid">
            {agentCapabilities.map(capability => <article className="agent-capability-card" key={capability.index}>
              <p className="small-label"><span>{capability.index}</span></p>
              <h3>{capability.title}</h3><p>{capability.description}</p>
            </article>)}
          </div>
          <div className="agent-deliverable">
            <div><p className="eyebrow">FROM REQUIREMENTS TO A CONTROLLED WORKFLOW</p><h3>A tailored agent workflow</h3><p>Define roles, connect the tools and data, coordinate tasks, and document when a human must review or approve an action.</p></div>
            <a className="button button-primary" href="#contact" onClick={() => chooseService('automation')}>Discuss an AI agent workflow <Icon name="arrow" size={18}/></a>
          </div>
          <div className="illustration-gallery-heading">
            <h3>Independent workflow examples</h3><p>Diagrams reconstructed from existing n8n workflow exports, alongside an illustrative optimization concept. They show workflow structure, not live production deployment.</p>
          </div>
          <div className="automation-grid">
            {automationVisuals.map(visual => <article className={`gallery-card automation-card automation-card--${visual.id}`} key={visual.id}>
              <h3>{visual.title}</h3>
              <WorkIllustration visual={visual} onOpen={openVisual}/>
            </article>)}
          </div>
        </div>
      </section>

      <section id="services" tabIndex={-1} className="section">
        <div className="page-width">
          <SectionHeading number="03" eyebrow="HOW I CAN HELP" title="Services I offer." description="Choose a service to discuss your business system, application or workflow needs."/>
          <div className="service-grid">{services.map(item => <article className="service-card" key={item.id}>
            <div className="service-top"><span className="service-icon"><Icon name={item.icon} size={25}/></span><span className="service-number">/ {item.index}</span></div>
            <h3>{item.title}</h3><p>{item.description}</p>
            <ul>{item.deliverables.map(deliverable => <li key={deliverable}><Icon name="check" size={15}/>{deliverable}</li>)}</ul>
            <a className="service-cta" href="#contact" onClick={() => chooseService(item.id)} aria-label={`Request ${item.title}`}>Request this service <Icon name="arrow" size={17}/></a>
          </article>)}</div>
        </div>
      </section>

      <section id="experience" tabIndex={-1} className="section page-width">
        <SectionHeading number="04" eyebrow="PROFESSIONAL JOURNEY" title="Experience & education." description="Software development, business requirements and digital delivery."/>
        <div className="experience-grid">
          <article className="experience-card experience-current"><p className="small-label"><span className="status-dot"/> CURRENT ROLE</p><h3>Software Engineer</h3><p className="experience-org">Wheels Up Holding</p><p className="experience-date">August 2025 — Present</p><p>Working on enterprise applications, business requirements, workflow design and digital delivery coordination.</p><div className="tags"><span>Enterprise systems</span><span>Project coordination</span><span>Software development</span></div></article>
          <article className="experience-card"><p className="small-label">EDUCATION</p><h3>Diploma in Programming and Databases</h3><p className="experience-org">King Saud University</p><p className="experience-date">Completed · December 2026</p><p>Academic foundation in programming, software principles and relational databases.</p></article>
        </div>
      </section>

      <section id="capabilities" tabIndex={-1} className="section section-tint">
        <div className="page-width">
          <SectionHeading number="05" eyebrow="CAPABILITIES" title="Skills & capabilities." description="Tools and disciplines I use in business systems, development and independent automation work."/>
          <div className="skills-grid">{capabilities.map(group => <article className="skills-card" key={group.label}><h3>{group.label}</h3><div className="tags">{group.items.map(item => <span key={item}>{item}</span>)}</div></article>)}</div>
        </div>
      </section>
      <Contact service={service} onServiceChange={setService}/>
    </main>
    {activeVisual && <IllustrationDialog visual={activeVisual} onClose={closeVisual}/>}
    <footer className="site-footer"><div className="page-width footer-content"><a className="wordmark" href="#home"><span className="wordmark-icon">AA<span>.</span></span><span>Abdulaziz Alikah</span></a><p>© {new Date().getFullYear()} · Software engineering & business systems</p><a href="#home" className="back-top">Back to top ↑</a></div></footer>
  </div>;
}
