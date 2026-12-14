export const serviceAreas = [
  {
    number: "01",
    slug: "strategy",
    category: "Business",
    title: "Strategy & transformation",
    short: "Make the next move a considered one.",
    description: "Get a clearer view of the business problem, decide what matters and turn priorities into a practical roadmap.",
    detail: "We connect business objectives with the processes, people and systems needed to make progress. The work starts with understanding the operating reality—not choosing a tool before the problem is clear.",
    capabilities: ["Business strategy and advisory", "Process review and optimization", "Digital transformation planning"],
  },
  {
    number: "02",
    slug: "digital-products",
    category: "Technology",
    title: "Digital products & engineering",
    short: "Build digital experiences people can use.",
    description: "From public-facing websites to internal tools, create software that is useful, considered and built to evolve.",
    detail: "We shape the experience, structure the product and engineer the systems behind it. The result should be easy to understand, dependable to operate and maintainable after launch.",
    capabilities: ["Websites and web applications", "Mobile products and internal tools", "Dashboards, APIs and integrations"],
  },
  {
    number: "03",
    slug: "brand-growth",
    category: "Brand & growth",
    title: "Brand, marketing & growth",
    short: "Give the right people a reason to remember you.",
    description: "Create a more coherent brand presence and a clearer path from discovery to enquiry.",
    detail: "Bring identity, content and digital channels into one consistent experience. Focus on the message, the audience and the next useful action rather than disconnected marketing activity.",
    capabilities: ["Brand strategy and identity", "Content and digital marketing", "Search visibility and lead generation"],
  },
  {
    number: "04",
    slug: "automation",
    category: "Operations",
    title: "Automation & connected operations",
    short: "Make everyday work flow better.",
    description: "Reduce repetitive effort and connect the tools and processes that keep the business moving.",
    detail: "Map the workflow first, then decide where integration or automation will genuinely help. Keep monitoring, human review and operational ownership part of the design.",
    capabilities: ["Workflow automation", "Business system integrations", "AI-assisted operations with human oversight"],
  },
] as const;

export const deliveryStages = [
  {
    number: "01",
    title: "Discover",
    summary: "Understand the context.",
    detail: "Clarify the business objective, users, stakeholders and the friction in the current experience or process.",
  },
  {
    number: "02",
    title: "Assess",
    summary: "See what is already there.",
    detail: "Review existing processes, platforms, data, constraints and dependencies before deciding what should change.",
  },
  {
    number: "03",
    title: "Strategize",
    summary: "Set a direction.",
    detail: "Prioritize opportunities, define a realistic scope and agree how progress and acceptance will be evaluated.",
  },
  {
    number: "04",
    title: "Design & build",
    summary: "Turn direction into a working solution.",
    detail: "Shape the experience and implementation in reviewable increments, with decisions and trade-offs made visible.",
  },
  {
    number: "05",
    title: "Implement",
    summary: "Put the work into use.",
    detail: "Prepare deployment, migration, access and user handover around the needs of the operating team.",
  },
  {
    number: "06",
    title: "Optimize & support",
    summary: "Keep improving with intent.",
    detail: "Review how the solution performs in practice and define support or improvement work against agreed needs.",
  },
] as const;

export const engagementDeliverables = [
  {
    number: "01",
    title: "Discovery brief",
    description: "A written view of the problem, the people affected, the constraints and the proposed scope.",
  },
  {
    number: "02",
    title: "Reviewed delivery",
    description: "Milestones, review points and acceptance criteria that keep the work aligned as it is developed.",
  },
  {
    number: "03",
    title: "Documented handover",
    description: "Source-code and account ownership, deployment details, operating notes and the agreed support route.",
  },
] as const;

export const workingPrinciples = [
  {
    number: "01",
    title: "Business-first pragmatism",
    description: "Choose approaches that serve the operating objective. Complexity should be justified by a real requirement.",
  },
  {
    number: "02",
    title: "Clear ownership",
    description: "Define responsibilities, approvals and hand-offs so delivery decisions do not disappear between disciplines.",
  },
  {
    number: "03",
    title: "Engineering discipline",
    description: "Prioritize maintainable design, appropriate security controls, testing and documentation.",
  },
  {
    number: "04",
    title: "Transparent communication",
    description: "Set realistic scope and timelines, explain trade-offs and identify capability boundaries early.",
  },
  {
    number: "05",
    title: "Sustainable handover",
    description: "Document the solution and clarify operational ownership so clients can maintain and extend their systems.",
  },
] as const;


export const engagementStandards = [
  {
    number: "01",
    title: "Clear scope",
    description: "Agree the problem, priorities, deliverables and acceptance criteria before work begins.",
  },
  {
    number: "02",
    title: "Visible decisions",
    description: "Make assumptions, trade-offs, responsibilities and progress understandable throughout delivery.",
  },
  {
    number: "03",
    title: "Defined ownership",
    description: "Clarify who controls the code, accounts, data, infrastructure and ongoing operations.",
  },
  {
    number: "04",
    title: "Documented handover",
    description: "Leave behind the access, operating notes and support arrangements needed to take the work forward.",
  },
] as const;

export const challengePaths = [
  {
    number: "01",
    title: "We need a clearer direction.",
    problem: "Priorities compete, processes feel fragmented or the next investment is not obvious.",
    label: "Strategy & transformation",
    href: "/services#strategy",
  },
  {
    number: "02",
    title: "Our digital experience needs work.",
    problem: "A website, product or internal tool no longer fits how people need to use it.",
    label: "Digital products & engineering",
    href: "/services#digital-products",
  },
  {
    number: "03",
    title: "Our value is not coming through.",
    problem: "The brand story is inconsistent or the path from discovery to enquiry is unclear.",
    label: "Brand, marketing & growth",
    href: "/services#brand-growth",
  },
  {
    number: "04",
    title: "Everyday work takes too much effort.",
    problem: "Manual steps, disconnected tools or repetitive administration slow the team down.",
    label: "Automation & connected operations",
    href: "/services#automation",
  },
] as const;
