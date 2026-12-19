import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createFluidStudioScene } from "./scene3d.js";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   DEEP-DIVE ENGINEERING CASE STUDIES DATA
   ========================================================================== */
const CASE_STUDIES = [
  {
    tag: "01 // LIVE E-COMMERCE CASE STUDY",
    title: "Sweet Heaven — Artisanal Patisserie & Bespoke Lab",
    lead: "A complete 12-page responsive patisserie e-commerce storefront designed for frictionless product discovery, custom catering inquiries, curated gift hampers, and interactive cart checkout.",
    flow: ["Semantic HTML5 Views", "CSS3 Grid/Flex System", "Vanilla JS Cart Controller", "GitHub Pages CDN"],
    bullets: [
      "Architected 12 cohesive pages (index, category catalog, checkout, catering, events, gift hampers, customer care, feedback, team, values, about, contact).",
      "Implemented client-side shopping cart state management and order summary calculations without heavy framework bloat.",
      "Optimized responsive breakpoints across mobile, tablet, and desktop viewports with fast static asset delivery.",
    ],
    code: `// Cart line-item total & state sync
function updateCheckoutSummary(cartItems) {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.querySelector("#cart-count").textContent = cartItems.length;
  document.querySelector("#cart-total").textContent = formatCurrency(subtotal);
}`,
    stack: ["HTML5", "CSS3", "Vanilla JavaScript", "Responsive Design", "GitHub Pages"],
    liveUrl: "https://ismailshah-dev.github.io/bakers/",
    repoUrl: "https://github.com/ismailshah-dev/bakers",
  },
  {
    tag: "02 // FULL-STACK AI ARCHITECTURE",
    title: "Orion Chat — Responsive Full-Stack AI Application",
    lead: "An ultra-responsive full-stack AI web application connecting dynamic client state to backend AI endpoints with resilient error handling, timeout protection, and fluid mobile ergonomics.",
    flow: ["Responsive Client UI", "Async REST Pipeline", "AI Model Orchestrator", "Fault-Tolerant State Sync"],
    bullets: [
      "Engineered end-to-end request lifecycle handling including optimistic UI updates, streaming progress feedback, and retry recovery.",
      "Built mobile-first workspace panels tested down to 320px width so prompts and outputs remain readable on any device.",
      "Combined AI-accelerated development velocity with rigorous manual debugging of async race conditions and API edge cases.",
    ],
    code: `async function dispatchPrompt(promptText, signal) {
  const res = await fetch("/api/ai/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: promptText.trim() }),
    signal,
  });
  if (!res.ok) throw new Error(\`AI pipeline error: \${res.status}\`);
  return res.json();
}`,
    stack: ["Full-Stack", "AI Integration", "REST APIs", "JavaScript ES6+", "Responsive UX"],
    liveUrl: "",
    repoUrl: "https://github.com/ismailshah-dev",
  },
  {
    tag: "03 // MICROSOFT BACKEND & SQL CORE",
    title: "Enterprise Order & Inventory Core (C# / .NET + SQL Server)",
    lead: "A relational backend architecture built with C#, .NET, and Microsoft SQL Server focused on strict data integrity, ACID transactions, parameterized T-SQL, and XML interoperability.",
    flow: ["ASP.NET Controller", "C# Domain Service", "Parameterized T-SQL", "SQL Server 3NF Schema"],
    bullets: [
      "Modeled normalized 3NF relational tables (Orders, OrderItems, Products, Customers) with foreign-key constraints and covering indexes.",
      "Wrote transaction-safe T-SQL stored procedures preventing negative stock writes under concurrent order placement.",
      "Added structured XML export/import serialization for seamless integration with legacy enterprise reporting tools.",
    ],
    code: `[HttpPost("orders")]
public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto) {
  if (!ModelState.IsValid) return ValidationProblem(ModelState);
  var orderId = await _orderService.PlaceOrderTransactionalAsync(dto);
  return CreatedAtAction(nameof(GetById), new { id = orderId }, new { orderId });
}`,
    stack: ["C#", ".NET / ASP.NET", "Microsoft SQL Server", "T-SQL", "XML"],
    liveUrl: "",
    repoUrl: "https://github.com/ismailshah-dev",
  },
  {
    tag: "04 // REAL-TIME 3D & GLSL SHADERS",
    title: "Fluid Matte-Satin 3D Developer Portfolio",
    lead: "A zero-build WebGL portfolio combining GPU 3D simplex-noise vertex displacement, instanced 72-tick chronograph micro-geometry, velocity-reactive camera FOV dolly-zoom, and Lenis + GSAP choreography.",
    flow: ["Lenis Inertia Scroll", "GSAP ScrollTrigger", "Three.js PBR Shader", "60 FPS Hardware MSAA"],
    bullets: [
      "Injected 3D simplex-noise vertex morphing and finite-difference surface normal reconstruction into MeshPhysicalMaterial.",
      "Added an instanced 72-needle brushed-bronze vernier bezel and 5 concentric portal rings that expand around the camera on scroll dive.",
      "Engineered calm matte-satin exposure and frosted readability backdrops for effortless WCAG AAA contrast across 320px–4K screens.",
    ],
    code: `// Reconstruct perturbed PBR normal on displaced sphere manifold
vec3 pCenter = sphereDir * (1.46 + dCenter);
vec3 pTan1   = dir1 * (1.46 + evalLiquidDisplacement(dir1));
vec3 pTan2   = dir2 * (1.46 + evalLiquidDisplacement(dir2));
objectNormal = normalize(cross(pTan1 - pCenter, pTan2 - pCenter));`,
    stack: ["Three.js", "Custom GLSL", "GSAP ScrollTrigger", "Lenis", "ES Modules"],
    liveUrl: "",
    repoUrl: "https://github.com/ismailshah-dev",
  },
];

/* ==========================================================================
   INTERACTIVE CODE & SQL ARCHITECTURE LAB SNIPPETS
   ========================================================================== */
const LAB_SNIPPETS = {
  csharp: {
    filename: "OrdersController.cs",
    notes: "C# / ASP.NET Core pattern: clean async controller action with DTO validation, cancellation token propagation, and typed HTTP status responses.",
    code: `[ApiController]
[Route("api/v1/[controller]")]
public sealed class OrdersController : ControllerBase
{
    private readonly IOrderRepository _orders;

    public OrdersController(IOrderRepository orders) => _orders = orders;

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderSummaryDto>> GetById(int id, CancellationToken ct)
    {
        var entity = await _orders.FindWithItemsAsync(id, ct);
        return entity is null ? NotFound() : Ok(entity.ToSummaryDto());
    }
}`,
  },
  sql: {
    filename: "usp_PlaceOrderTransactional.sql",
    notes: "SQL Server (T-SQL) pattern: atomic ACID transaction verifying available stock with UPDLOCK before inserting order items and decrementing inventory.",
    code: `CREATE PROCEDURE dbo.usp_PlaceOrderTransactional
    @CustomerId INT,
    @ProductId  INT,
    @Quantity   INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRAN;
        UPDATE dbo.Products WITH (UPDLOCK, ROWLOCK)
        SET StockQty = StockQty - @Quantity
        WHERE ProductId = @ProductId AND StockQty >= @Quantity;

        IF @@ROWCOUNT = 0
            THROW 50001, 'Insufficient inventory for requested product.', 1;

        INSERT INTO dbo.Orders (CustomerId, ProductId, Quantity, CreatedUtc)
        VALUES (@CustomerId, @ProductId, @Quantity, SYSUTCDATETIME());
    COMMIT TRAN;
END;`,
  },
  ai: {
    filename: "aiStreamPipeline.js",
    notes: "Full-Stack AI pattern: timeout-guarded async request wrapper with clean AbortController cancellation and structured fallback state.",
    code: `export async function runAiCompletion({ prompt, timeoutMs = 15000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch("/api/v1/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt.trim() }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(\`Upstream status \${response.status}\`);
    return { ok: true, data: await response.json() };
  } catch (err) {
    return { ok: false, error: err.name === "AbortError" ? "Request timed out" : err.message };
  } finally {
    clearTimeout(timer);
  }
}`,
  },
  xml: {
    filename: "xmlCatalogSync.js",
    notes: "JavaScript / jQuery & XML pattern: parsing structured enterprise XML product feeds safely with DOMParser validation and normalized object mapping.",
    code: `export function parseCatalogXml(xmlString) {
  const doc = new DOMParser().parseFromString(xmlString, "application/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) throw new Error("Malformed XML payload received");

  return Array.from(doc.querySelectorAll("Catalog > Product")).map((node) => ({
    sku: node.getAttribute("sku") ?? "",
    title: node.querySelector("Title")?.textContent?.trim() ?? "Untitled",
    price: Number(node.querySelector("Price")?.textContent ?? 0),
  }));
}`,
  },
};

/* ==========================================================================
   1. BOOT 3D SCENE + LENIS SMOOTH INERTIA SCROLL + PROGRESS BAR
   ========================================================================== */
const canvas = document.getElementById("webgl-canvas");
const studioScene = createFluidStudioScene(canvas);
const progressFill = document.getElementById("scroll-progress-fill");

let scrollVelocity = 0;
let lenisInstance = null;

if (!prefersReducedMotion) {
  lenisInstance = new Lenis({
    duration: 1.18,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.98,
  });

  lenisInstance.on("scroll", (e) => {
    scrollVelocity = e.velocity || 0;
    if (studioScene) studioScene.setScrollVelocity(scrollVelocity);
    if (progressFill && e.limit > 0) {
      progressFill.style.transform = `scaleX(${(e.scroll / e.limit).toFixed(4)})`;
    }
    ScrollTrigger.update();
  });

  gsap.ticker.add((time) => {
    lenisInstance.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

/* ==========================================================================
   2. ACCESSIBLE MOBILE NAVIGATION DRAWER
   ========================================================================== */
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileDrawer = document.getElementById("mobile-nav-drawer");

function setMobileMenuOpen(open) {
  if (!mobileMenuBtn || !mobileDrawer) return;
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
  mobileDrawer.hidden = !open;
}

if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
    setMobileMenuOpen(!isOpen);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMobileMenuOpen(false);
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;
    const targetEl = document.querySelector(targetId);
    if (targetEl) {
      e.preventDefault();
      setMobileMenuOpen(false);
      if (lenisInstance) {
        lenisInstance.scrollTo(targetEl, { offset: -70, duration: 1.3 });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

/* ==========================================================================
   3. TOAST HELPER
   ========================================================================== */
const toastPill = document.getElementById("toast-pill");
const toastMsg = document.getElementById("toast-msg");
let toastTimer = null;

function showToast(text) {
  if (toastMsg) toastMsg.textContent = text;
  if (toastPill) {
    toastPill.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastPill.classList.remove("show"), 2600);
  }
}

/* ==========================================================================
   4. INTERACTIVE CODE & SQL ARCHITECTURE LAB CONTROLLER
   ========================================================================== */
const labFilename = document.getElementById("lab-filename");
const labCodeDisplay = document.getElementById("lab-code-display");
const labNotes = document.getElementById("lab-notes");
const copyLabBtn = document.getElementById("copy-lab-code");
let activeLabKey = "csharp";

function renderLabTab(key) {
  const item = LAB_SNIPPETS[key] || LAB_SNIPPETS.csharp;
  activeLabKey = key;
  if (labFilename) labFilename.textContent = item.filename;
  if (labCodeDisplay) labCodeDisplay.textContent = item.code;
  if (labNotes) labNotes.textContent = item.notes;
}

document.querySelectorAll(".lab-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.lab || "csharp";
    document.querySelectorAll(".lab-tab").forEach((b) => {
      const match = b === btn;
      b.classList.toggle("active", match);
      b.setAttribute("aria-selected", String(match));
    });
    renderLabTab(key);
    if (!prefersReducedMotion && labCodeDisplay) {
      gsap.fromTo(labCodeDisplay, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" });
    }
  });
});

if (copyLabBtn) {
  copyLabBtn.addEventListener("click", async () => {
    const item = LAB_SNIPPETS[activeLabKey];
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.code);
      showToast(`Copied ${item.filename}`);
    } catch {
      showToast(`Selected ${item.filename}`);
    }
  });
}

renderLabTab("csharp");

/* ==========================================================================
   5. DEEP-DIVE CASE STUDY MODAL CONTROLLER
   ========================================================================== */
const modalBackdrop = document.getElementById("case-modal-backdrop");
const modalCloseBtn = document.getElementById("case-modal-close");
const modalTag = document.getElementById("case-modal-tag");
const modalTitle = document.getElementById("case-modal-title");
const modalLead = document.getElementById("case-modal-lead");
const modalFlow = document.getElementById("case-modal-flow");
const modalBullets = document.getElementById("case-modal-bullets");
const modalCode = document.getElementById("case-modal-code");
const modalStack = document.getElementById("case-modal-stack");
const modalActions = document.getElementById("case-modal-actions");

function openCaseModal(idx) {
  const data = CASE_STUDIES[idx];
  if (!data || !modalBackdrop) return;

  if (modalTag) modalTag.textContent = data.tag;
  if (modalTitle) modalTitle.textContent = data.title;
  if (modalLead) modalLead.textContent = data.lead;
  if (modalFlow) {
    modalFlow.innerHTML = data.flow
      .map((step, i) => `<span class="flow-step">${step}</span>${i < data.flow.length - 1 ? '<span class="flow-arrow">&rarr;</span>' : ""}`)
      .join("");
  }
  if (modalBullets) {
    modalBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join("");
  }
  if (modalCode) modalCode.textContent = data.code;
  if (modalStack) {
    modalStack.innerHTML = data.stack.map((s) => `<span>${s}</span>`).join("");
  }
  if (modalActions) {
    let html = "";
    if (data.liveUrl) {
      html += `<a href="${data.liveUrl}" target="_blank" rel="noopener" class="pill-btn pill-gold"><span>Live Demo</span></a>`;
    }
    if (data.repoUrl) {
      html += `<a href="${data.repoUrl}" target="_blank" rel="noopener" class="pill-btn pill-outline"><span>GitHub Repo</span></a>`;
    }
    modalActions.innerHTML = html;
  }

  modalBackdrop.hidden = false;
  if (lenisInstance) lenisInstance.stop();
  if (!prefersReducedMotion) {
    gsap.fromTo(".case-modal", { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.34, ease: "power3.out" });
  }
}

function closeCaseModal() {
  if (!modalBackdrop || modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  if (lenisInstance) lenisInstance.start();
}

document.querySelectorAll(".case-trigger").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openCaseModal(Number(btn.dataset.case || 0));
  });
});

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeCaseModal);
if (modalBackdrop) {
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeCaseModal();
  });
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCaseModal();
    setMobileMenuOpen(false);
  }
});

/* ==========================================================================
   6. MULTI-ACT SCROLL ZOOM-IN / ZOOM-OUT CHOREOGRAPHY (DOM + 3D CAMERA)
   ========================================================================== */
function initAnimations() {
  const curtain = document.getElementById("intro-curtain");
  setTimeout(() => {
    if (curtain) curtain.classList.add("hidden");

    if (!prefersReducedMotion) {
      gsap.from(".hero-heading .line-inner", {
        yPercent: 112,
        duration: 1.1,
        stagger: 0.09,
        ease: "power4.out",
      });

      gsap.from(".hero-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        delay: 0.18,
        ease: "power3.out",
      });
    }
  }, 280);

  if (prefersReducedMotion) {
    document.querySelectorAll(".portal-slide").forEach((s, i) => {
      if (i === 0) s.style.opacity = "1";
    });
    return;
  }

  // ACT I: Hero Copy Zoom-Out Recede + 3D Sculpture Centers
  gsap.to("#hero-zoom-copy", {
    scale: 0.85,
    y: -75,
    opacity: 0,
    rotateX: 8,
    ease: "power2.in",
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom 25%",
      scrub: 0.8,
    },
  });

  if (studioScene) {
    const p = studioScene.scrollPose;

    gsap.to(p, {
      centerMix: 1,
      camZMult: 0.68,
      ringExpand: 1.45,
      orbitSpinY: 0.85,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: 1.0,
      },
    });
  }

  // ACT II: Pinned 3-Stage Portal Zoom-Through Sequence
  const slides = gsap.utils.toArray(".portal-slide");
  const ringHud = document.getElementById("portal-ring-hud");

  if (slides.length === 3) {
    const portalTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#portal-stage",
        start: "top top",
        end: "+=230%",
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
      },
    });

    if (ringHud) {
      portalTl.fromTo(ringHud, { scale: 0.45, opacity: 0.15 }, { scale: 2.1, opacity: 0, duration: 3.0, ease: "none" }, 0);
    }

    portalTl
      .fromTo(slides[0], { scale: 0.42, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.48, ease: "power2.out" }, 0.0)
      .to(slides[0], { scale: 2.2, opacity: 0, duration: 0.48, ease: "power2.in" }, 0.58)
      .fromTo(slides[1], { scale: 0.42, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.48, ease: "power2.out" }, 1.0)
      .to(slides[1], { scale: 2.2, opacity: 0, duration: 0.48, ease: "power2.in" }, 1.58)
      .fromTo(slides[2], { scale: 0.42, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 0.48, ease: "power2.out" }, 2.0)
      .to(slides[2], { scale: 1.55, opacity: 0, duration: 0.44, ease: "power2.in" }, 2.56);

    if (studioScene) {
      const p = studioScene.scrollPose;
      portalTl
        .to(
          p,
          {
            camZMult: 0.46,
            ringExpand: 2.55,
            scaleMult: 1.15,
            orbitSpinY: 3.1,
            camRoll: 0.14,
            duration: 1.7,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          p,
          {
            camZMult: 1.24,
            ringExpand: 1.0,
            scaleMult: 0.86,
            xShift: 2.1,
            zOffset: -1.3,
            orbitSpinY: 4.5,
            camRoll: 0,
            duration: 1.3,
            ease: "power2.inOut",
          },
          1.7
        );
    }
  }

  // ACT III: Selected Work — Bi-Directional 3D Perspective Zoom Cards
  gsap.fromTo(
    ".zoom-heading-block",
    { scale: 0.84, y: 40, opacity: 0 },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".zoom-heading-block",
        start: "top 90%",
        end: "top 52%",
        scrub: 0.7,
      },
    }
  );

  gsap.utils.toArray(".work-card-3d").forEach((card) => {
    gsap.fromTo(
      card,
      { scale: 0.82, rotateX: 11, y: 72, opacity: 0.15 },
      {
        scale: 1,
        rotateX: 0,
        y: 0,
        opacity: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 95%",
          end: "top 52%",
          scrub: 0.65,
        },
      }
    );

    gsap.fromTo(
      card,
      { scale: 1, rotateX: 0, opacity: 1 },
      {
        scale: 0.89,
        rotateX: -8,
        opacity: 0.25,
        ease: "power2.in",
        immediateRender: false,
        scrollTrigger: {
          trigger: card,
          start: "bottom 42%",
          end: "bottom 4%",
          scrub: 0.65,
        },
      }
    );
  });

  // ACT IV: Code & SQL Architecture Lab Zoom-In Entrance
  gsap.fromTo(
    ".lab-zoom-panel",
    { scale: 0.85, rotateX: 9, y: 64, opacity: 0.15 },
    {
      scale: 1,
      rotateX: 0,
      y: 0,
      opacity: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#architecture-lab",
        start: "top 92%",
        end: "top 44%",
        scrub: 0.75,
      },
    }
  );

  // ACT V: 4-Pillar Services Bento Grid Zoom-In Cards
  gsap.fromTo(
    ".zoom-process-heading",
    { scale: 0.86, y: 36, opacity: 0 },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".zoom-process-heading",
        start: "top 90%",
        end: "top 55%",
        scrub: 0.7,
      },
    }
  );

  gsap.utils.toArray(".bento-card").forEach((bento, i) => {
    gsap.fromTo(
      bento,
      { scale: 0.84, y: 54, rotateX: 8, opacity: 0.15 },
      {
        scale: 1,
        y: 0,
        rotateX: 0,
        opacity: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: bento,
          start: `top ${94 - (i % 2) * 4}%`,
          end: "top 56%",
          scrub: 0.65,
        },
      }
    );
  });

  // ACT VI: About Section — Opposing Clip-Path Curtain + Portrait Lens Zoom-Out
  gsap.fromTo(
    "#about-zoom-card",
    { scale: 0.88, y: 56, opacity: 0.2 },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#about",
        start: "top 90%",
        end: "top 40%",
        scrub: 0.8,
      },
    }
  );

  gsap.fromTo(
    "#portrait-clip-stage",
    { clipPath: "inset(14% 14% 14% 14% round 32px)" },
    {
      clipPath: "inset(0% 0% 0% 0% round 26px)",
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#about",
        start: "top 82%",
        end: "center 52%",
        scrub: 0.85,
      },
    }
  );

  gsap.fromTo(
    "#portrait-zoom-img",
    { scale: 1.32 },
    {
      scale: 1.0,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#about",
        start: "top 82%",
        end: "center 48%",
        scrub: 0.9,
      },
    }
  );

  gsap.utils.toArray("#about .scroll-fade").forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        toggleActions: "play none none reverse",
      },
    });
  });

  if (studioScene) {
    const p = studioScene.scrollPose;

    gsap.to(p, {
      xShift: -2.2,
      yOffset: 0.1,
      zOffset: -1.4,
      camZMult: 0.96,
      ringExpand: 1.2,
      orbitSpinY: 5.8,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#architecture-lab",
        start: "top bottom",
        end: "center center",
        scrub: 1.1,
      },
    });

    gsap.to(p, {
      xShift: 2.1,
      yOffset: -0.1,
      zOffset: -1.5,
      camZMult: 1.08,
      ringExpand: 1.05,
      orbitSpinY: 7.1,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#process",
        start: "top bottom",
        end: "center center",
        scrub: 1.1,
      },
    });

    gsap.to(p, {
      xShift: -2.15,
      yOffset: 0.15,
      zOffset: -1.6,
      camZMult: 1.02,
      orbitSpinY: 8.5,
      silkOpacity: 0.18,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#about",
        start: "top bottom",
        end: "center center",
        scrub: 1.1,
      },
    });

    gsap.to(p, {
      xShift: 0,
      yOffset: 0.2,
      zOffset: -1.0,
      scaleMult: 1.06,
      camZMult: 0.8,
      ringExpand: 1.38,
      orbitSpinY: 10.2,
      silkOpacity: 0.32,
      ease: "power2.inOut",
      scrollTrigger: {
        trigger: "#contact",
        start: "top bottom",
        end: "center center",
        scrub: 1.1,
      },
    });
  }

  // ACT VII: Contact Finale Zoom-In Arrival
  gsap.fromTo(
    "#contact-zoom-panel",
    { scale: 0.8, y: 64, opacity: 0.15 },
    {
      scale: 1,
      y: 0,
      opacity: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#contact",
        start: "top 88%",
        end: "center 56%",
        scrub: 0.85,
      },
    }
  );
}

/* ==========================================================================
   7. PROJECT CARD HOVER, TILT & CLICK-TO-INSPECT
   ========================================================================== */
document.querySelectorAll(".work-card-3d").forEach((card) => {
  const inner = card.querySelector(".work-card-inner");

  card.addEventListener("pointerenter", () => {
    document.body.classList.add("project-hover");
    const moodIdx = Number(card.dataset.mood || 0) + 1;
    if (studioScene) studioScene.setMood(moodIdx);
  });

  card.addEventListener("pointermove", (e) => {
    if (prefersReducedMotion || window.innerWidth <= 980 || !inner) return;
    const rect = inner.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    inner.style.transform = `perspective(1100px) rotateY(${(px * 5.5).toFixed(2)}deg) rotateX(${(-py * 5.5).toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
  });

  card.addEventListener("pointerleave", () => {
    document.body.classList.remove("project-hover");
    if (inner) inner.style.transform = "perspective(1100px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)";
    if (studioScene) studioScene.setMood(0);
  });

  // Clicking card body (outside direct anchor links) opens Case Study modal
  card.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    openCaseModal(Number(card.dataset.case || 0));
  });
});

/* ==========================================================================
   8. LIVE KARACHI CLOCK & QUICK-INQUIRY COMPOSER
   ========================================================================== */
const clockEl = document.getElementById("karachi-clock");
function updateKarachiClock() {
  if (!clockEl) return;
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Karachi",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date());
    clockEl.textContent = `Karachi, PK • ${formatted} PKT • Available`;
  } catch {
    clockEl.textContent = "Karachi, PK • UTC+5 • Available";
  }
}
updateKarachiClock();
setInterval(updateKarachiClock, 1000);

let selectedTopic = "Junior Role / Internship";
document.querySelectorAll(".topic-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".topic-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    selectedTopic = chip.dataset.topic || "Engineering Inquiry";
  });
});

const inquiryForm = document.getElementById("quick-inquiry-form");
if (inquiryForm) {
  inquiryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const sender = document.getElementById("inq-name")?.value?.trim() || "Hiring Team";
    const note = document.getElementById("inq-msg")?.value?.trim() || "Hi Ismail, we reviewed your 3D portfolio and would love to connect.";
    const subject = encodeURIComponent(`[${selectedTopic}] Inquiry from ${sender}`);
    const body = encodeURIComponent(`Hi Ismail,\n\n${note}\n\n— ${sender}`);
    window.location.href = `mailto:ismailalishah2007@gmail.com?subject=${subject}&body=${body}`;
    showToast("Opening mail client with your inquiry...");
  });
}

/* ==========================================================================
   9. MARQUEE, CURSOR & COPY EMAIL
   ========================================================================== */
const marqueeTrack = document.getElementById("marquee-track");
if (marqueeTrack && !prefersReducedMotion) {
  let xPercent = 0;
  let direction = -1;

  function tickMarquee() {
    if (scrollVelocity > 0.15) direction = -1;
    else if (scrollVelocity < -0.15) direction = 1;

    const speedBoost = Math.min(Math.abs(scrollVelocity) * 0.018, 0.28);
    xPercent += direction * (0.028 + speedBoost);
    scrollVelocity *= 0.92;

    if (xPercent <= -50) xPercent += 50;
    if (xPercent > 0) xPercent -= 50;

    marqueeTrack.style.transform = `translate3d(${xPercent.toFixed(3)}%, 0, 0)`;
    requestAnimationFrame(tickMarquee);
  }
  requestAnimationFrame(tickMarquee);
}

const softCursor = document.getElementById("soft-cursor");
const projectPill = document.getElementById("project-cursor-pill");

if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;
  let px = mx;
  let py = my;

  window.addEventListener(
    "pointermove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true }
  );

  function tickPointers() {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    px += (mx - px) * 0.12;
    py += (my - py) * 0.12;

    if (softCursor) {
      softCursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
    if (projectPill) {
      projectPill.style.transform = `translate3d(${(px + 28).toFixed(1)}px, ${(py - 24).toFixed(1)}px, 0) translate(-50%, -50%) scale(${
        document.body.classList.contains("project-hover") ? 1 : 0.65
      })`;
    }
    requestAnimationFrame(tickPointers);
  }
  requestAnimationFrame(tickPointers);

  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("pointerenter", () => document.body.classList.add("cursor-grow"));
    el.addEventListener("pointerleave", () => document.body.classList.remove("cursor-grow"));
  });

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (window.innerWidth <= 980) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "translate3d(0, 0, 0)";
    });
  });
}

document.querySelectorAll(".copy-email").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email || "ismailalishah2007@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast(email);
    }
  });
});

initAnimations();
