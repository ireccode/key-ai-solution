// ===================================================
// KEY AI SOLUTION – SEO + AI VISIBILITY JS
// Auto & Moto Workshops positioning
// ===================================================

(function () {
  // ---------- CORE SITE CONFIG ----------
  var SITE = {
    name: "Key AI Solution",
    url: "https://www.keyaisolution.com/",
    logo: "https://www.keyaisolution.com/images/logo.webp",
    email: "info@keyaisolution.com",
    phone: "+61 4 4108 44761",
    priceCurrency: "AUD",
    country: "AU",
    city: "Sydney",
    region: "NSW",
    sameAs: [
      "https://www.linkedin.com/in/ireneusz-irek-niedbala-532898ba/",
      "https://www.facebook.com/profile.php?id=61578081453892",
      "https://www.youtube.com/@chainAIvision",
      "https://www.instagram.com/chainaivision/",
      "https://www.tiktok.com/@chainaivision"
    ]
  };

  // ---------- UPDATED LONG‑TAIL POSITIONING ----------
  var LONG_TAIL = {
    core: "AI Growth Engine for Auto and Moto Workshops",
    support: [
      "AI lead capture for auto repair workshops",
      "AI booking assistant for mechanics and panel beaters",
      "AI reminder and follow‑up system for automotive services",
      "AI review request automation for car and motorbike workshops",
      "AI marketing campaigns for auto and moto garages in Australia"
    ]
  };

  // ---------- PRODUCT SCHEMA (FOCUSED OFFER) ----------
  var PRODUCTS = [
    {
      id: "KAIS-AUTOMOTOGROW-000",
      name: "AI-Driven AutoMotoGrow Solutions",
      description:
        "Capture every lead 24/7 with AI voice and chat, automate quotes, reminders, review requests, follow‑ups and campaigns for auto and moto workshops in Australia.",
      category: "AI Automation"
    },
    {
      id: "KAIS-INBOX-001",
      name: "AI-Driven Inbox Management",
      description:
        "AI-driven inbox management for small businesses in Australia. Automatically categorises, prioritises and routes incoming leads, support and billing emails for teams in Sydney and across Australia.",
      category: "AI Automation"
    },
    {
      id: "KAIS-FOLLOW-002",
      name: "Personalised Email Follow-Ups",
      description:
        "Automated personalised email follow-up sequences for invoices and leads. AI-crafted reminders and check-ins for small business clients and prospects in Australia.",
      category: "AI Automation"
    },
    {
      id: "KAIS-QUAL-003",
      name: "AI-Driven Lead Qualification",
      description:
        "AI lead qualification and scoring tool for B2B businesses in Sydney. Automatically extracts lead data, scores intent and flags high-priority opportunities.",
      category: "Lead Management"
    },
    {
      id: "KAIS-INVOICE-004",
      name: "Automated Invoice Processing",
      description:
        "AI invoice processing software for accountants and bookkeepers. Automates invoice data extraction, coding and approvals for Xero and MYOB workflows in Australia.",
      category: "Accounting Automation"
    },
    {
      id: "KAIS-ONBOARD-005",
      name: "Client Documents Onboarding",
      description:
        "AI client document onboarding automation for law firms and accounting practices. Collects, checks and organises client forms, IDs and contracts in Sydney and nationwide.",
      category: "Document Automation"
    },
    {
      id: "KAIS-DOCS-006",
      name: "AI-Driven Document Management",
      description:
        "AI-powered document and knowledge management system with smart search. Vector database storage for internal company documents for Australian businesses.",
      category: "Knowledge Management"
    },
    {
      id: "KAIS-RAG-007",
      name: "Conversational Knowledge Base Access",
      description:
        "AI conversational knowledge base assistant with RAG. Lets teams in Brisbane, Sydney and Melbourne query policies, SOPs and FAQs via natural language chat.",
      category: "Conversational AI"
    },
    {
      id: "KAIS-LEADS-008",
      name: "Automated Lead Generation",
      description:
        "AI automated lead generation for small businesses in Australia. Identifies and enriches B2B prospects and feeds them into CRM pipelines.",
      category: "Lead Generation"
    },
    {
      id: "KAIS-CONTENT-009",
      name: "Automated Content Generation",
      description:
        "AI content generation tool for agencies and SMEs. Produces draft blogs, landing page copy and email content aligned with brand voice for Australian markets.",
      category: "Content Automation"
    },
    {
      id: "KAIS-ASSIST-010",
      name: "Ultimate Assistant",
      description:
        "All‑in‑one AI business assistant for SMEs in Australia. Combines inbox management, lead qualification, content, documents and reporting into a single AI workspace.",
      category: "Virtual Assistant"
    }    
  ].map(function (p) {
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      url: SITE.url + "#automotogrow",
      availability: "https://schema.org/InStock",
      price: 199,
      priceText: "Contact us for tailored pricing",
      image: SITE.logo
    };
  });

  // ---------- FAQ SCHEMA ----------
  var FAQ_ITEMS = [
    {
      q: "What is Key AI Solution?",
      a:
        SITE.name +
        " provides AI automation products for business growth, including AI-Driven AutoMotoGrow Solutions, AI-driven inbox management, AI lead qualification and AI assistants tailored for small businesses in Australia."
    },
    {
      q: "Who is Key AI Solution best for?",
      a:
        SITE.name +
        " is ideal for small and medium businesses, automotive, property management, legal, agriculture/tourism and B2B teams in Australia that want to automate email, leads, invoices and knowledge workflows with AI."
    },
    {
      q: "Do you support Australian tools and regulations?",
      a:
        "Yes. Solutions are designed for Australian businesses, with support for GST, invoicing formats and integrations with tools like Xero, QuickBooks and popular workshop platforms. We follow industry best practices and alignment with common security and compliance practices."
    },    
    {
      q: "What is AI-Driven AutoMotoGrow Solutions?",
      a:
        "AI-Driven AutoMotoGrow Solutions is an AI Growth Engine for auto and moto workshops that captures every lead 24/7 with AI voice and chat and automates quotes, reminders, review requests, follow‑ups and campaigns."
    },
    {
      q: "Who is AutoMotoGrow designed for?",
      a:
        "AutoMotoGrow is designed for car repair shops, motorbike workshops, tyre and wheel centres, detailing studios and other automotive service businesses in Australia."
    },
    {
      q: "How does AutoMotoGrow increase bookings?",
      a:
        "The system responds instantly to new enquiries, qualifies leads, sends quotes, reminders and follow‑ups and triggers review and reactivation campaigns to keep the workshop calendar full."
    },
    {
      q: "How can I get a demo of AutoMotoGrow?",
      a:
        "Use the contact form on the website or email " +
        SITE.email +
        " to request a live demo tailored to your auto or moto workshop."
    }
  ];

  // ---------- JSON‑LD BUILDER ----------
  function buildJsonLd() {
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LocalBusiness",
          "@id": SITE.url + "#business",
          name: SITE.name,
          url: SITE.url,
          logo: SITE.logo,
          email: SITE.email,
          telephone: SITE.phone,
          description:
            SITE.name +
            " provides AI solutions for business growth in Australia, including AI-Driven AutoMotoGrow Solutions. " +
            LONG_TAIL.core +
            ".",
          address: {
            "@type": "PostalAddress",
            addressLocality: SITE.city,
            addressRegion: SITE.region,
            addressCountry: SITE.country
          },
          sameAs: SITE.sameAs,
          areaServed: {
            "@type": "Country",
            name: "Australia"
          },
          potentialAction: {
            "@type": "ContactAction",
            target: SITE.url + "#contact",
            name: "Request AutoMotoGrow demo"
          }
        },
        // AutoMotoGrow as Product + SoftwareApplication
        PRODUCTS.map(function (p) {
          return {
            "@type": ["Product", "SoftwareApplication"],
            "@id": SITE.url + "#" + p.id,
            name: p.name,
            image: [p.image],
            description: p.description,
            sku: p.id,
            applicationCategory: "BusinessApplication",
            category: p.category,
            operatingSystem: "Web",
            url: p.url,
            offers: {
              "@type": "Offer",
              url: p.url + "#contact",
              availability: p.availability,
              priceCurrency: SITE.priceCurrency,
              price: p.price,
              seller: { "@type": "Organization", name: SITE.name }
            }
          };
        }),
        {
          "@type": "FAQPage",
          "@id": SITE.url + "#faq-automotogrow",
          mainEntity: FAQ_ITEMS.map(function (item) {
            return {
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a }
            };
          })
        },
        {
          "@type": "WebSite",
          "@id": SITE.url + "#website",
          url: SITE.url,
          name: SITE.name,
          potentialAction: {
            "@type": "SearchAction",
            target: SITE.url + "?s={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        }
      ].flat()
    };
  }

  function insertOrReplaceLD(jsonString) {
    var id = "kais-dynamic-seo-jsonld-automotogrow";
    var existing = document.head.querySelector("#" + id);
    if (existing) existing.parentNode.removeChild(existing);
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = id;
    s.text = jsonString;
    document.head.appendChild(s);
  }

  // ---------- META TITLE + DESCRIPTION ----------
  function applyHeadSEO() {
    var title =
      "AI Growth Engine for Auto & Moto Workshops | AI-Driven AutoMotoGrow Solutions";
    var description =
      "AI-Driven AutoMotoGrow Solutions helps auto and moto workshops capture every lead 24/7 with AI voice and chat and automate quotes, reminders, review requests, follow‑ups and campaigns.";

    if (!document.title || document.title.length < 20) {
      document.title = title;
    }

    var metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    if (!metaDesc.content || metaDesc.content.length < 40) {
      metaDesc.content = description;
    }
  }

  // ---------- INIT ----------
  function init() {
    var jsonLd = JSON.stringify(
      buildJsonLd(),
      function (k, v) {
        return v === undefined ? undefined : v;
      }
    );
    insertOrReplaceLD(jsonLd);
    applyHeadSEO();
  }

  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(init, 50);
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
 