// ---------------------------------------------------------------------------
// Site content lives here so it's easy to update without touching the layout.
// Add a talk, model, or game by copying an entry and editing it.
// ---------------------------------------------------------------------------

const LINKS = {
  repo: "https://github.com/BrownandCaldwell-Public/tidywater",
  docs: "https://brownandcaldwell-public.github.io/tidywater/",
  cran: "https://cran.r-project.org/package=tidywater",
  refs: "https://github.com/BrownandCaldwell-Public/tidywater/wiki/References",
  issues: "https://github.com/BrownandCaldwell-Public/tidywater/issues",
  sidestreams: "https://libbymckenna.github.io/sidestreams/",
  // bit.ly short link keeps working if the dashboard host ever moves
  dashboard: "https://bit.ly/BCOpenWTP",
  dashboardEmbed: "https://brwncald-dev-carbonate-dashboard.azurewebsites.net/",
};

// Process groups used for the filter chips on the Models tab
const GROUPS = {
  core: { label: "Water & acid–base", color: "#2B2785" },
  coag: { label: "Coagulation & organics", color: "#6BA539" },
  dis: { label: "Disinfection & DBPs", color: "#2FA4D9" },
  ozone: { label: "Ozone & AOP", color: "#7B61C9" },
  corr: { label: "Corrosion & metals", color: "#F08A2E" },
  cost: { label: "Costs & mass", color: "#C2457A" },
};

const MODELS = [
  // ---- Water & acid-base --------------------------------------------------
  {
    fn: "define_water", group: "core",
    what: "Builds the “water” object: pH, alkalinity, ions, organics, temperature and more, with ionic strength and activity calculated for you.",
    sources: ["Crittenden et al. (2012) eq. 5-37, 5-38, 5-45", "Snoeyink & Jenkins (1980)", "Lewis & Randall (1921)", "Harned & Owen (1958)"],
    use: "The starting point. Every other model takes a water in and hands a water back, which is what lets you chain them with %>%.",
  },
  {
    fn: "chemdose_ph", group: "core",
    what: "New pH, alkalinity and ion balance after dosing acids, bases, coagulants, chlorine, CO₂ and more.",
    sources: ["Benjamin (2015) Appendix A.1–A.2 (equilibrium constants)", "Davies (1967) via Crittenden et al. (2012) eq. 5-43"],
    use: "Solves the carbonate, phosphate, ammonia, chlorine and sulfate equilibria with temperature and ionic-strength corrections.",
  },
  {
    fn: "solvedose_ph / solvedose_alk", group: "core",
    what: "Finds the chemical dose that hits a target pH or alkalinity.",
    sources: ["Inverse of chemdose_ph (numerical root-finding)"],
    use: "Answers “how much caustic do I need?” by searching chemdose_ph for the dose.",
  },
  {
    fn: "blend_waters", group: "core",
    what: "Blended water quality from any number of sources and flow ratios.",
    sources: ["Mass balance + acid–base equilibrium (as in chemdose_ph)"],
    use: "Mixes the waters by mass, then re-solves pH so carbonate chemistry stays right.",
  },
  {
    fn: "decarbonate_ph / opensys_ph", group: "core",
    what: "pH after stripping CO₂, or after a water reaches equilibrium with the atmosphere.",
    sources: ["Henry’s law + carbonate equilibrium", "Benjamin (2015)"],
    use: "Used for aeration, open basins and decarbonators.",
  },
  {
    fn: "balance_ions", group: "core",
    what: "Adds Na⁺, K⁺, Cl⁻ or SO₄²⁻ so the water is electrically neutral.",
    sources: ["Electroneutrality"],
    use: "Fills the gaps in partial lab data so the equilibrium models behave.",
  },

  // ---- Coagulation & organics ---------------------------------------------
  {
    fn: "chemdose_toc", group: "coag",
    what: "Settled-water DOC, TOC and UV254 after alum, ferric, ACH or PACl.",
    sources: ["Edwards (1997)", "Wilder & Korak (2025)", "U.S. EPA (2001) WTP Model"],
    use: "Empirical Langmuir sorption of DOC to coagulant floc, with Alum, Ferric, General, Low-DOC and reuse coefficient sets.",
  },
  {
    fn: "regulate_toc", group: "coag",
    what: "Checks whether TOC removal meets the Stage 1 D/DBP Rule step 1 requirements.",
    sources: ["Stage 1 Disinfectants & DBP Rule (1998)"],
    use: "Looks up the required % removal from raw TOC and alkalinity.",
  },
  {
    fn: "pac_toc", group: "coag",
    what: "DOC removal by powdered activated carbon.",
    sources: ["Cho (2007)"],
    use: "Regression on PAC dose (5\u201330 mg/L), contact time and carbon type (bituminous, lignite or wood).",
  },
  {
    fn: "gac_toc / gacrun_toc / gacbv_toc", group: "coag",
    what: "GAC effluent TOC, full breakthrough curves, and bed volumes to a target DOC.",
    sources: ["Zachman & Summers (2010)", "U.S. EPA (2001) WTP Model"],
    use: "Empirical breakthrough model; choose EBCT, media size (12x40 or 8x30) and level of pretreatment.",
  },
  {
    fn: "biofilter_toc", group: "coag",
    what: "TOC removal through biologically active filters.",
    sources: ["Terry & Summers (2018)", "Peterson & Summers (2021)", "Terry et al. (2024)"],
    use: "Picks the model from EBCT, ozonation, media type and (optionally) measured ATP, including reuse-specific models.",
  },

  // ---- Disinfection & DBPs -------------------------------------------------
  {
    fn: "chemdose_dbp", group: "dis",
    what: "Formation of TTHMs, HAA5 and individual species after chlorination.",
    sources: ["U.S. EPA (2001) WTP Model eq. 5-131, 5-134, 5-139, 5-142"],
    use: "Raw, coagulated and GAC-treated equations, with plant or distribution-system corrections.",
  },
  {
    fn: "chemdose_chlordecay", group: "dis",
    what: "Free chlorine or chloramine residual over time.",
    sources: ["U.S. EPA (2001) WTP Model"],
    use: "EPA WTP Model decay equations for raw or coagulated water, chlorine or chloramine.",
  },
  {
    fn: "chemdose_chloramine", group: "dis",
    what: "Breakpoint chlorination: free chlorine, mono-, di- and trichloramine.",
    sources: ["U.S. EPA Chlorine Breakpoint Curve Simulator"],
    use: "Solves the chloramine kinetic system with deSolve.",
  },
  {
    fn: "chemdose_inorgdemand", group: "dis",
    what: "Chlorine consumed by iron, manganese and ammonia.",
    sources: ["Reaction stoichiometry"],
    use: "Subtracts inorganic demand before you calculate residuals or CT.",
  },
  {
    fn: "solvect_chlorine", group: "dis",
    what: "Chlorine CT and Giardia / virus log inactivation.",
    sources: ["Smith et al. (1995)", "U.S. EPA (1991) Table E-7", "U.S. EPA (2020)"],
    use: "Combines residual, contact time and baffle factor with EPA CT tables.",
  },

  // ---- Ozone & AOP ---------------------------------------------------------
  {
    fn: "solveresid_o3", group: "ozone",
    what: "Ozone residual decay over time.",
    sources: ["U.S. EPA (2001) WTP Model"],
    use: "Feeds solvect_o3 and ozonate_bromate.",
  },
  {
    fn: "solvect_o3", group: "ozone",
    what: "Ozone CT and log inactivation of Giardia, Crypto and viruses.",
    sources: ["U.S. EPA (2020) eq. 4-4 to 4-7"],
    use: "Integrates the first-order decay curve across the contactor.",
  },
  {
    fn: "ozonate_bromate", group: "ozone",
    what: "Bromate formed during ozonation.",
    sources: ["Ozekin (1994)", "Sohn et al. (2004)", "Song et al. (1996)", "Galey et al. (1997)", "Siddiqui et al. (1994)"],
    use: "Pick the published empirical model that fits your water.",
  },
  {
    fn: "scavenge_oh", group: "ozone",
    what: "Background hydroxyl radical scavenging rate.",
    sources: ["Buxton et al. (1988)", "Wols & Hofman-Caris (2012)", "Wols et al. (2014)", "Vinge et al. (2020, 2021)", "+5 more"],
    use: "Sums scavenging by carbonate, DOC, bromide and more for UV/AOP screening.",
  },

  // ---- Corrosion & metals --------------------------------------------------
  {
    fn: "calculate_corrosion", group: "corr",
    what: "Six corrosion and scaling indices: AI, RI, LSI, LI, CSMR and CCPP.",
    sources: ["Langelier (1936)", "Ryznar (1944)", "Larson & Skold (1958)", "AWWA (1977)", "Merrill & Sanks (1977–78)", "Trussell (1998)", "Nguyen et al. (2011)", "Plummer & Busenberg (1982)", "Schock (1984)"],
    use: "CCPP is solved iteratively with the same equilibrium engine as chemdose_ph.",
  },
  {
    fn: "dissolve_pb", group: "corr",
    what: "Theoretical dissolved lead from lead solids equilibrium.",
    sources: ["U.S. EPA TELSS", "Wahman et al. (2021)", "Schock et al. (1996)", "Xie & Giammar (2007)", "+6 more"],
    use: "Ported from EPA’s TELSS code; finds the controlling solid for your water.",
  },
  {
    fn: "dissolve_cu", group: "corr",
    what: "Dissolved copper concentration.",
    sources: ["Lytle et al. (2018)"],
    use: "Empirical model from bench-scale solubility tests: pH, DIC and orthophosphate.",
  },

  // ---- Costs & mass --------------------------------------------------------
  {
    fn: "solvecost_chem / _power / _solids / _labor", group: "cost",
    what: "Annual chemical, power, solids-disposal and labor costs.",
    sources: ["Unit-cost arithmetic", "MECC ENV295 Residuals lesson 3b"],
    use: "Turns doses and flows into dollars so scenarios can be compared on cost.",
  },
  {
    fn: "solvemass_chem / solvemass_solids", group: "cost",
    what: "Chemical feed (lb/day) and solids production.",
    sources: ["MECC ENV295 Residuals lesson 3b"],
    use: "Sizes feed systems and residuals handling.",
  },
];

// who: "sierra" | "libby" | "both" | "team"
const TALKS = [
  { year: 2026, date: "Nov 2026", event: "AWWA WQTC", title: "Coding with AI", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2026, date: "2026", event: "posit::conf(2026)", title: "Crying, Caching, and Compiling: The Five Stages of R Optimization", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2026, date: "Apr 29, 2026", event: "AZ Water Annual Conference", title: "Big Benefits from Modeling", who: "libby", speakers: "Libby McKenna · Fresh Ideas" },

  { year: 2025, date: "Dec 4, 2025", event: "Denver R Meetup", title: "{tidywater}", who: "both", speakers: "Libby McKenna & Sierra Johnson" },
  { year: 2025, date: "Nov 12, 2025", event: "AWWA WQTC", title: "Preparing for Wildfires Using Existing Infrastructure", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2025, date: "Oct 2, 2025", event: "Intermountain Section AWWA", title: "Burning Issues: Preparing Golden’s Water Treatment Plant for Wildfire Challenges", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2025, date: "Sep 16, 2025", event: "posit::conf(2025)", title: "Enemies to Lovers: How non-programmers can make sparks fly when using testthat during package development", who: "libby", speakers: "Libby McKenna" },
  { year: 2025, date: "Sep 11, 2025", event: "Virginia WaterJAM", title: "BC:OpenWTP: Water Treatment Modeling Made Easy (and Free!)", who: "team", speakers: "Oliver Haugland" },
  { year: 2025, date: "2025", event: "Rocky Mountain Water Conference", title: "Burning Issues: Preparing Golden’s Water Treatment Plant for Wildfire Challenges", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2025, date: "2025", event: "Rocky Mountain Water Conference", title: "Collaborative Chemistry: Tackling challenges together during demonstration-scale soda ash testing", who: "libby", speakers: "Libby McKenna & Shiloh Thompson" },
  { year: 2025, date: "2025", event: "Rocky Mountain Water Conference", title: "A Golden Opportunity: Using Data-Driven Analysis to Identify and Evaluate Disinfection Alternatives", who: "team", speakers: "Brown and Caldwell team" },
  { year: 2025, date: "2025", event: "NC One Water", title: "Model Smarter, Not Harder: An open-source tool for cost-effective and scalable modeling", who: "team", speakers: "Hania Zanib" },
  { year: 2025, date: "May 8, 2025", event: "PNWS AWWA", title: "Using Water Quality Modeling to Improve Wildfire Resiliency", who: "libby", speakers: "Libby McKenna" },
  { year: 2025, date: "Apr 16, 2025", event: "New York section conference", title: "BC:OpenWTP: Water Treatment Modeling Made Easy (and Free!)", who: "team", speakers: "Alex Wohlgemuth & Katie Porter" },
  { year: 2025, date: "Mar 21, 2025", event: "Texas Water", title: "BC:OpenWTP: Water Treatment Modeling Made Easy (and Free!)", who: "team", speakers: "Jesse Hamm & Damon Roth" },
  { year: 2025, date: "Mar 14, 2025", event: "AZ Water Treatment Seminar", title: "Leveraging modeling and bench-scale testing to improve resiliency of surface water plants to treat acute wildfire impacts", who: "team", speakers: "Brown and Caldwell team" },

  { year: 2024, date: "Nov 20, 2024", event: "AWWA WQTC", title: "Addressing the Interoperability Crisis in Water Treatment Modeling", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2024, date: "Jul 2, 2024", event: "useR! 2024", title: "Oops All Solvers! Democratizing Access to Water Treatment Models", who: "sierra", speakers: "Sierra Johnson" },
  { year: 2024, date: "2024", event: "Rocky Mountain Water Conference", title: "Modeling complex blend and chemical dose scenarios using R-programming tools", who: "libby", speakers: "Libby McKenna" },
];

const GAMES = [
  {
    title: "Drip: Escape from Plant Nine",
    by: "Libby McKenna",
    who: "libby",
    url: "https://01a237bb-1690-3bb9-25d7-b9902fcabbf5.share.connect.posit.cloud/",
    img: "assets/game-drip.jpg",
    blurb: "A water-chemistry mystery. Wake up as a droplet sealed inside a treatment plant, crack the Operator’s puzzles, and learn tidywater on the way out. The chemistry engine is ported from tidywater and checked against it in tests.",
    tags: ["escape room", "puzzles", "story"],
    host: "Posit Connect Cloud",
  },
  {
    title: "tidywater game",
    by: "Sierra Johnson",
    who: "sierra",
    url: "https://sierrajohnson.github.io/tidywater-game/",
    code: "https://github.com/sierrajohnson/tidywater-game",
    img: "assets/game-sierra.jpg",
    blurb: "Learn water chemistry one round at a time. Function practice and Code it run real tidywater in your browser (webR). Gut check (drop a pin on the number line) and Mystery function (six guesses) are just for fun, and you can challenge friends with a link.",
    tags: ["quiz", "webR", "challenge a friend"],
    host: "GitHub Pages",
  },
];
