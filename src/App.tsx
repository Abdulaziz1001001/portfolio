import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { agentCapabilities, approvedVisuals, automationVisuals, capabilities, projects, services, type PortfolioVisual } from './content';
import ParticlesBackground from './components/ui/ParticlesBackground';
import { arabic, t, alternateLanguageHref } from './locale';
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
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-directional={name === "arrow" || name === "up-right" ? "" : undefined}>{paths[name]}</svg>;
}

function SectionHeading({ number, eyebrow, title, description }: { number: string; eyebrow: string; title: string; description: string }) {
  return <div className="section-heading">
    <div><p className="eyebrow"><span>{number}</span> {eyebrow}</p><h2>{title}</h2></div>
    {description && <p className="section-intro">{description}</p>}
  </div>;
}

function WorkIllustration({ visual, onOpen }: { visual: PortfolioVisual; onOpen: (visual: PortfolioVisual, trigger: HTMLButtonElement) => void }) {
  return <figure className="work-illustration">
    <button type="button" className="illustration-button" aria-label={arabic ? `تكبير نموذج ${t(visual.title)}` : `Enlarge ${visual.title} illustration`} onClick={event => onOpen(visual, event.currentTarget)}>
      <img src={visual.src} alt={t(visual.alt)} width={visual.width ?? 1440} height={visual.height ?? 960} loading="lazy" decoding="async"/>
      <span className="illustration-enlarge"><Icon name="up-right" size={15}/> {t("View illustration")}</span>
    </button>
    <figcaption className="illustration-caption">
      <span className="illustration-disclaimer">{t(visual.disclaimer ?? "Illustrative concept · Not a production screenshot")}</span>
      {visual.caption && <p>{t(visual.caption)}</p>}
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
      <div className="dialog-heading"><div><p className="small-label">{t(visual.disclaimer ?? "Illustrative concept · Not a production screenshot")}</p><h2 id="illustration-dialog-title">{t(visual.title)}</h2></div>
        <button ref={closeRef} type="button" className="dialog-close" aria-label={t("Close illustration")} onClick={() => ref.current?.close()}>×</button>
      </div>
      <div className="dialog-tools"><button type="button" className="button button-secondary button-small" aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>{zoomed ? t('Fit to screen') : t('Zoom in')}</button><span>{zoomed ? t('Scroll to explore the full-size image.') : t('Expand to read the diagram details.')}</span></div>
      <div className={`dialog-image-scroll ${zoomed ? 'dialog-image-zoomed' : ''}`} tabIndex={0} aria-label={t("Illustration image")}>
        <img src={visual.src} alt={t(visual.alt)} width={visual.width ?? 1440} height={visual.height ?? 960}/>
      </div>
      {visual.caption && <p className="dialog-caption">{t(visual.caption)}</p>}
    </div>
  </dialog>;
}

function Header({paused, onToggleMotion}: {paused: boolean; onToggleMotion: () => void}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  return <header className="site-header">
    <div className="nav-shell page-width">
      <a className="wordmark" href="#home" aria-label={t("Abdulaziz Alikah, home")}>
        <span className="wordmark-icon" dir="ltr">AA<span>.</span></span><span className="wordmark-name" dir="ltr">Abdulaziz Alikah</span>
      </a>
      <nav className={`navigation ${mobileOpen ? 'navigation-open' : ''}`} id="site-navigation" aria-label={t("Main navigation")} onKeyDown={(event) => { if (event.key === 'Escape' && mobileOpen) { setMobileOpen(false); menuRef.current?.focus(); } }}>
        {navigation.map(([href, label]) => <a href={href} key={href} onClick={() => setMobileOpen(false)}>{t(label)}</a>)}
        <a className="button button-small button-primary" href="#contact" onClick={() => setMobileOpen(false)}>{t("Request a service")} <Icon name="up-right" size={15}/></a>
      </nav>
      <div className="header-tools">
        <a className="locale-toggle" href={alternateLanguageHref(window.location.hash)} onClick={event => { event.currentTarget.href = alternateLanguageHref(window.location.hash); }} hrefLang={arabic ? "en" : "ar"} lang={arabic ? "en" : "ar"} aria-label={arabic ? "Switch to English" : "Switch to Arabic"}>{arabic ? "English" : "العربية"}</a>
        <button type="button" className="motion-toggle" aria-label={paused ? (arabic ? "تشغيل الحركة" : "Resume background motion") : (arabic ? "إيقاف الحركة" : "Pause background motion")} aria-pressed={paused} onClick={onToggleMotion}><span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span></button>
        <button ref={menuRef} type="button" className="menu-toggle" aria-label={mobileOpen ? t('Close navigation') : t('Open navigation')} aria-expanded={mobileOpen} aria-controls="site-navigation" onClick={() => setMobileOpen(open => !open)}>
        <span/><span/><span/>
      </button>
      </div>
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
    nameField?.setCustomValidity(name.trim() ? '' : t('Please enter your name.'));
    detailsField?.setCustomValidity(details.trim() ? '' : t('Please describe your project.'));
    if (!formRef.current?.reportValidity() || !isCompleteInquiry(input)) event.preventDefault();
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Enter in a form field never sends or stores visitor information.
    if (isCompleteInquiry(input)) document.getElementById('open-email-draft')?.focus();
  }
  return <section id="contact" tabIndex={-1} className="section contact-section">
    <div className="page-width">
      <SectionHeading number="06" eyebrow={t("LET'S CONNECT")} title={t("Let's discuss your project.")} description={t("Have a project or professional opportunity in mind? Tell me what you need.")} />
      <div className="contact-grid">
        <div className="contact-details">
          <p className="small-label">{t("DIRECT CHANNELS")}</p>
          <a className="contact-link" href={`mailto:${publicContact.email}`}><span className="contact-icon"><Icon name="mail"/></span><span><strong>{t("Email")}</strong><small dir="ltr">{publicContact.email}</small></span><Icon name="up-right" size={17}/></a>
          <a className="contact-link" href={publicContact.linkedin} target="_blank" rel="noopener noreferrer"><span className="contact-icon"><Icon name="linkedin"/></span><span><strong>LinkedIn</strong><small>{t("Connect professionally")}</small></span><Icon name="up-right" size={17}/></a>
          <a className="contact-link" href={`https://wa.me/${publicContact.whatsapp}`} target="_blank" rel="noopener noreferrer"><span className="contact-icon"><Icon name="message"/></span><span><strong>WhatsApp</strong><small>{t("Start a conversation")}</small></span><Icon name="up-right" size={17}/></a>
          <p className="location"><span className="status-dot"/> {t("Based in Riyadh, Saudi Arabia · Arabic & English")}</p>
        </div>
        <form ref={formRef} className="inquiry-form" onSubmit={handleSubmit} aria-describedby="form-note">
          <p className="small-label">{t("REQUEST A SERVICE")}</p><h3>{t("Tell me what you need.")}</h3>
          <label htmlFor="service-choice">{t("Service")}</label>
          <select id="service-choice" value={service} onChange={event => onServiceChange(event.target.value)}>{serviceOptions.map(option => <option value={option.id} key={option.id}>{t(option.label)}</option>)}</select>
          <div className="form-row">
            <div><label htmlFor="contact-name">{t("Your name")} <span>*</span></label><input required id="contact-name" name="name" autoComplete="name" value={name} onChange={event => { event.target.setCustomValidity(''); setName(event.target.value); }} placeholder={t("Name or company")} maxLength={100}/></div>
            <div><label htmlFor="contact-email">{t("Email")} <span>{t("(optional)")}</span></label><input id="contact-email" name="email" type="email" dir="ltr" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254}/></div>
          </div>
          <label htmlFor="contact-details">{t("Project details")} <span>*</span></label>
          <textarea required id="contact-details" name="details" value={details} onChange={event => { event.target.setCustomValidity(''); setDetails(event.target.value); }} placeholder={t("What are you building or improving? Share your goals and a brief overview.")} rows={5} maxLength={1800}/>
          <div className="draft-buttons">
            <a id="open-email-draft" className="button button-primary" href={draft.email} onClick={handleDraft}><Icon name="mail" size={18}/> {t("Open email draft")}</a>
            <a className="button button-secondary" href={draft.whatsapp} target="_blank" rel="noopener noreferrer" onClick={handleDraft}><Icon name="message" size={18}/> {t("Open WhatsApp draft")}</a>
          </div>
          <p id="form-note" className="form-note">{t("Your chosen app opens the draft for you to review and send. Nothing is sent automatically or stored on this website. Please avoid confidential information.")}</p>
        </form>
      </div>
    </div>
  </section>;
}

export default function App() {
  const [service, setService] = useState('general');
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    document.documentElement.lang = arabic ? 'ar' : 'en';
    document.documentElement.dir = arabic ? 'rtl' : 'ltr';
    if (arabic) {
      document.title = 'عبدالعزيز | مهندس برمجيات وتنسيق وكلاء الذكاء الاصطناعي';
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', 'https://abdulaziz-portfolio-one.vercel.app/ar');
      document.querySelector('meta[name="description"]')?.setAttribute('content', 'عبدالعزيز — مهندس برمجيات في الرياض. المشاريع والأنظمة المؤسسية وخدمات تنسيق وكلاء الذكاء الاصطناعي.');
    }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = (event: MediaQueryListEvent) => setPaused(event.matches);
    preference.addEventListener('change',change);
    return () => preference.removeEventListener('change',change);
  }, []);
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
    <ParticlesBackground paused={paused}/>
    <a className="skip-link" href="#main-content">{t("Skip to content")}</a>
    <Header paused={paused} onToggleMotion={() => setPaused(v => !v)}/>
    <main id="main-content" tabIndex={-1}>
      <section id="home" tabIndex={-1} className="hero page-width">
        <div className="hero-main">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="status-dot"/> {t("SOFTWARE ENGINEER · AI AGENT ORCHESTRATION")}</p>
            <p className="hero-name">{t("Hi, I'm Abdulaziz Alikah.")}</p>
            <h1>{t("Practical software.")}<br/> <em>{t("Better business.")}</em></h1>
            <p className="hero-description">{t("I build practical digital systems and connect AI agents, data and workflows to the way teams operate.")}</p>
            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">{t("Explore my work")} <Icon name="arrow"/></a>
              <a href="#contact" className="button button-secondary" onClick={() => chooseService('general')}>{t("Request a service")} <Icon name="up-right"/></a>
            </div>
          </div>
          <aside className="hero-visual" aria-label={t("Professional focus")}>
            <div className="hero-visual-head"><span className="small-label">{t("PROFESSIONAL FOCUS")}</span><span className="signal"><i/><i/><i/></span></div>
            <div className="hero-visual-body"><div className="hero-visual-center portrait-center">
              <div className="portrait-matte"><img src="/abdulaziz-portrait.webp" alt={t("Abdulaziz Alikah, wearing a white thobe and red shemagh")} width={720} height={863} decoding="async" fetchPriority="high" /></div>
              <p className="portrait-name" dir="ltr">{t("ABDULAZIZ ALIKAH")}</p>
              <span className="visual-code">{t("SYSTEMS / AGENTS / OPERATIONS")}</span>
            </div>
            <div className="focus-list"><div><span>01</span><strong>{t("Enterprise systems")}</strong><Icon name="layers"/></div><div><span>02</span><strong>{t("Application development")}</strong><Icon name="code"/></div><div><span>03</span><strong>{t("AI agents & automation")}</strong><Icon name="workflow"/></div></div>
            </div><div className="hero-visual-foot"><span>{t("RIYADH, SAUDI ARABIA")}</span><span dir="ltr">EN / AR</span></div>
          </aside>
        </div>
        <div className="hero-credentials"><span><strong>{t("Professional role")}</strong>{t("Software Engineer")}</span><span><strong>{t("Education")}</strong>{t("King Saud University · Diploma, 2026")}</span><span><strong>{t("Focus")}</strong>{t("Enterprise systems · AI agents · Automation")}</span></div>
      </section>

      <section id="projects" tabIndex={-1} className="section page-width">
        <SectionHeading number="01" eyebrow={t("SELECTED WORK")} title={t("Projects & systems.")} description={t("Selected enterprise systems and development work, with the problem, my contribution and the technical approach.")} />
        <div className="projects-grid">
          {projects.map(project => <article className="project-card" key={project.id}>
            <WorkIllustration visual={approvedVisuals[project.id]} onOpen={openVisual}/>
            <div className="project-body">
              <p className="small-label project-label"><span>{project.index}</span>{t(project.label)}</p>
              <h3>{t(project.title)}</h3>
              <dl><div><dt>{t("Problem")}</dt><dd>{t(project.context)}</dd></div><div><dt>{t("My contribution")}</dt><dd>{t(project.contribution)}</dd></div><div><dt>{t("Approach")}</dt><dd>{t(project.approach)}</dd></div></dl>
              <div className="tags">{project.tags.map(tag => <span key={t(tag)}>{t(tag)}</span>)}</div>
            </div>
          </article>)}
        </div>
        <div className="illustration-gallery-heading">
          <h3>{t("More capability illustrations")}</h3>
          <p>{t("Explore how I approach data and procurement. These are illustrative concepts, not production screenshots.")}</p>
        </div>
        <div className="illustration-gallery">
          {[approvedVisuals.database, approvedVisuals.procurement].map(visual =>
            <article className="gallery-card" key={visual.id}>
              <h4>{t(visual.title)}</h4>
              <WorkIllustration visual={visual} onOpen={openVisual}/>
            </article>
          )}
        </div>
      </section>

      <section id="automation" tabIndex={-1} className="section section-tint automation-section">
        <div className="page-width">
          <SectionHeading number="02" eyebrow={t("INDEPENDENT PERSONAL PRACTICE")} title={t("Agentic Systems & Automation")} description={t("I design, connect, manage and guide AI agents around the needs of business operations and projects. This is an independent area of practice, separate from my current employment.")}/>
          <div className="agent-capability-grid">
            {agentCapabilities.map(capability => <article className="agent-capability-card" key={capability.index}>
              <p className="small-label"><span>{capability.index}</span></p>
              <h3>{t(capability.title)}</h3><p>{t(capability.description)}</p>
            </article>)}
          </div>
          <div className="agent-deliverable">
            <div><p className="eyebrow">{t("FROM REQUIREMENTS TO A CONTROLLED WORKFLOW")}</p><h3>{t("A tailored agent workflow")}</h3><p>{t("Define roles, connect the tools and data, coordinate tasks, and document when a human must review or approve an action.")}</p></div>
            <a className="button button-primary" href="#contact" onClick={() => chooseService('automation')}>{t("Discuss an AI agent workflow")} <Icon name="arrow" size={18}/></a>
          </div>
          <div className="illustration-gallery-heading">
            <h3>{t("Independent workflow examples")}</h3><p>{t("Diagrams reconstructed from existing n8n workflow exports, alongside an illustrative optimization concept. They show workflow structure, not live production deployment.")}</p>
          </div>
          <div className="automation-grid">
            {automationVisuals.map(visual => <article className={`gallery-card automation-card automation-card--${visual.id}`} key={visual.id}>
              <h3>{t(visual.title)}</h3>
              <WorkIllustration visual={visual} onOpen={openVisual}/>
            </article>)}
          </div>
        </div>
      </section>

      <section id="services" tabIndex={-1} className="section">
        <div className="page-width">
          <SectionHeading number="03" eyebrow={t("HOW I CAN HELP")} title={t("Services I offer.")} description={t("Choose a service to discuss your business system, application or workflow needs.")}/>
          <div className="service-grid">{services.map(item => <article className="service-card" key={item.id}>
            <div className="service-top"><span className="service-icon"><Icon name={item.icon} size={25}/></span><span className="service-number">/ {item.index}</span></div>
            <h3>{t(item.title)}</h3><p>{t(item.description)}</p>
            <ul>{item.deliverables.map(deliverable => <li key={t(deliverable)}><Icon name="check" size={15}/>{t(deliverable)}</li>)}</ul>
            <a className="service-cta" href="#contact" onClick={() => chooseService(item.id)} aria-label={arabic ? `اطلب ${t(item.title)}` : `Request ${item.title}`}>{t("Request this service")} <Icon name="arrow" size={17}/></a>
          </article>)}</div>
        </div>
      </section>

      <section id="experience" tabIndex={-1} className="section page-width">
        <SectionHeading number="04" eyebrow={t("PROFESSIONAL JOURNEY")} title={t("Experience & education.")} description={t("Software development, business requirements and digital delivery.")}/>
        <div className="experience-grid">
          <article className="experience-card experience-current"><p className="small-label"><span className="status-dot"/> {t("CURRENT ROLE")}</p><h3>{t("Software Engineer")}</h3><p className="experience-org">Wheels Up Holding</p><p className="experience-date">{t("August 2025 — Present")}</p><p>{t("Working on enterprise applications, business requirements, workflow design and digital delivery coordination.")}</p><div className="tags"><span>{t("Enterprise systems")}</span><span>{t("Project coordination")}</span><span>{t("Software development")}</span></div></article>
          <article className="experience-card"><p className="small-label">{t("EDUCATION")}</p><h3>{t("Diploma in Programming and Databases")}</h3><p className="experience-org">{t("King Saud University")}</p><p className="experience-date">{t("Completed · December 2026")}</p><p>{t("Academic foundation in programming, software principles and relational databases.")}</p></article>
        </div>
      </section>

      <section id="capabilities" tabIndex={-1} className="section section-tint">
        <div className="page-width">
          <SectionHeading number="05" eyebrow={t("CAPABILITIES")} title={t("Skills & capabilities.")} description={t("Tools and disciplines I use in business systems, development and independent automation work.")}/>
          <div className="skills-grid">{capabilities.map(group => <article className="skills-card" key={t(group.label)}><h3>{t(group.label)}</h3><div className="tags">{group.items.map(item => <span key={t(item)}>{t(item)}</span>)}</div></article>)}</div>
        </div>
      </section>
      <Contact service={service} onServiceChange={setService}/>
    </main>
    {activeVisual && <IllustrationDialog visual={activeVisual} onClose={closeVisual}/>}
    <footer className="site-footer"><div className="page-width footer-content"><a className="wordmark" href="#home"><span className="wordmark-icon" dir="ltr">AA<span>.</span></span><span>Abdulaziz Alikah</span></a><p>© {new Date().getFullYear()} · {t("Software engineering & business systems")}</p><a href="#home" className="back-top">{t("Back to top ↑")}</a></div></footer>
  </div>;
}
