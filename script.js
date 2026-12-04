document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('footer-year').textContent = new Date().getFullYear();

      /* ----------------------------------------------------------------------
         1. Data-Driven Configuration: Plans, Feature Matrix & FAQs
         ---------------------------------------------------------------------- */
      const PRICING_PLANS = [
        {
          id: 'basic',
          name: 'Basic',
          description: 'Essential tools for solo creators and early-stage projects.',
          monthlyPrice: 12,
          yearlyPrice: 9,
          ctaText: 'Get Started',
          isPopular: false,
          features: [
            { text: 'Up to 5 active cloud projects', included: true },
            { text: '25 GB encrypted SSD storage', included: true },
            { text: 'Real-time analytics dashboard', included: true },
            { text: 'Standard email support (24h SLA)', included: true },
            { text: 'Team collaboration workspaces', included: false },
            { text: 'Custom domains & SSO / SAML', included: false }
          ]
        },
        {
          id: 'standard',
          name: 'Standard',
          description: 'Everything growing teams need to ship, monitor, and collaborate faster.',
          monthlyPrice: 29,
          yearlyPrice: 23,
          ctaText: 'Choose Standard',
          isPopular: true,
          badgeText: 'Most Popular',
          features: [
            { text: 'Unlimited active cloud projects', included: true },
            { text: '250 GB encrypted SSD storage', included: true },
            { text: 'Advanced funnel & retention insights', included: true },
            { text: 'Priority chat & email support (4h SLA)', included: true },
            { text: 'Up to 15 team seats & role permissions', included: true },
            { text: 'Dedicated account manager & SAML SSO', included: false }
          ]
        },
        {
          id: 'premium',
          name: 'Premium',
          description: 'Advanced security, dedicated support, and unlimited scale for teams.',
          monthlyPrice: 79,
          yearlyPrice: 63,
          ctaText: 'Subscribe Now',
          isPopular: false,
          features: [
            { text: 'Unlimited projects & global edge nodes', included: true },
            { text: '2 TB encrypted SSD storage + backups', included: true },
            { text: 'Custom SQL & BI warehouse exports', included: true },
            { text: '24/7 dedicated Slack & phone engineer', included: true },
            { text: 'Unlimited team seats & granular RBAC', included: true },
            { text: 'Custom domains, SAML SSO & HIPAA BAA', included: true }
          ]
        }
      ];

      const COMPARISON_SECTIONS = [
        {
          category: 'Core Workspace',
          rows: [
            { feature: 'Active Cloud Projects', basic: 'Up to 5', standard: 'Unlimited', premium: 'Unlimited' },
            { feature: 'Custom Domains & Free SSL', basic: false, standard: 'Up to 5 domains', premium: 'Unlimited' },
            { feature: 'Automated Daily Snapshots', basic: '7-day retention', standard: '30-day retention', premium: '365-day retention' },
            { feature: 'API Rate Limit', basic: '10,000 req/day', standard: '250,000 req/day', premium: 'Unlimited' }
          ]
        },
        {
          category: 'Collaboration & Storage',
          rows: [
            { feature: 'Encrypted SSD Storage', basic: '25 GB', standard: '250 GB', premium: '2 TB' },
            { feature: 'Included Team Seats', basic: '1 user', standard: 'Up to 15 users', premium: 'Unlimited users' },
            { feature: 'Shared Workspaces & Comments', basic: false, standard: true, premium: true }
          ]
        },
        {
          category: 'Security & Support',
          rows: [
            { feature: 'Two-Factor Authentication (2FA)', basic: true, standard: true, premium: true },
            { feature: 'Enterprise SAML 2.0 SSO & Audit Logs', basic: false, standard: false, premium: true },
            { feature: 'Support SLA & Channels', basic: 'Email (24h)', standard: 'Priority Chat (4h)', premium: '24/7 Dedicated Engineer' }
          ]
        }
      ];

      const FAQ_ITEMS = [
        {
          question: 'Can I switch between plans or change my billing cycle anytime?',
          answer:
            'Yes. You can upgrade, downgrade, or toggle between Monthly and Yearly billing directly from your workspace settings at any time. Upgrades take effect immediately with prorated credit, while downgrades apply at the start of your next billing cycle.'
        },
        {
          question: 'How does the 20% annual billing discount work?',
          answer:
            'When you select Yearly billing, you pay for 12 months upfront at a 20% discounted monthly equivalent—saving $36/year on Basic, $72/year on Standard, and $192/year on Premium.'
        },
        {
          question: 'Is there a free trial before I get billed?',
          answer:
            'Every CloudPulse plan includes a full-featured 14-day free trial with no credit card required upfront. You can explore all features in your chosen tier and decide before your trial concludes.'
        },
        {
          question: 'What is your refund policy if I cancel early?',
          answer:
            'If you are not completely satisfied within the first 30 days of a paid subscription, contact our billing team for a full, no-questions-asked refund. You can also cancel future renewals with a single click.'
        },
        {
          question: 'Which payment methods do you accept?',
          answer:
            'We accept all major credit and debit cards (Visa, Mastercard, American Express, Discover), Apple Pay, Google Pay, and ACH / wire invoicing for annual Premium subscriptions.'
        },
        {
          question: 'Can I add extra team seats or storage to my existing plan?',
          answer:
            'Absolutely. Standard and Premium workspaces allow you to add additional team members or extra 100 GB storage blocks on demand without needing to migrate your projects.'
        }
      ];

      /* ----------------------------------------------------------------------
         2. Application State & DOM References
         ---------------------------------------------------------------------- */
      let isYearly = false;
      const animationFrames = {};

      const billingToggle = document.getElementById('billing-toggle');
      const labelMonthly = document.getElementById('label-monthly');
      const labelYearly = document.getElementById('label-yearly');
      const plansGrid = document.getElementById('plans-grid');
      const comparisonTbody = document.getElementById('comparison-tbody');
      const faqList = document.getElementById('faq-list');

      // Modal DOM References
      const modalBackdrop = document.getElementById('plan-modal-backdrop');
      const modalCloseBtn = document.getElementById('modal-close-btn');
      const modalBillingBadge = document.getElementById('modal-billing-badge');
      const modalPlanTitle = document.getElementById('modal-plan-title');
      const summaryTierName = document.getElementById('summary-tier-name');
      const summaryCycle = document.getElementById('summary-cycle');
      const summarySavings = document.getElementById('summary-savings');
      const summaryTotal = document.getElementById('summary-total');
      const modalConfirmBtn = document.getElementById('modal-confirm-btn');
      const modalSuccessNote = document.getElementById('modal-success-note');

      /* ----------------------------------------------------------------------
         3. Render Pricing Cards
         ---------------------------------------------------------------------- */
      function renderPricingCards() {
        plansGrid.innerHTML = PRICING_PLANS.map((plan) => {
          const initialPrice = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
          const annualTotal = plan.yearlyPrice * 12;
          const annualSavings = (plan.monthlyPrice - plan.yearlyPrice) * 12;

          const featuresHTML = plan.features
            .map((feat) => {
              const iconSVG = feat.included
                ? `<span class="feature-icon is-check" aria-hidden="true">
                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                       <polyline points="20 6 9 17 4 12"></polyline>
                     </svg>
                   </span>`
                : `<span class="feature-icon is-cross" aria-hidden="true">
                     <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                       <line x1="18" y1="6" x2="6" y2="18"></line>
                       <line x1="6" y1="6" x2="18" y2="18"></line>
                     </svg>
                   </span>`;

              return `
                <li class="feature-item ${feat.included ? '' : 'is-excluded'}">
                  ${iconSVG}
                  <span>${feat.text}</span>
                </li>
              `;
            })
            .join('');

          return `
            <article class="plan-card ${plan.isPopular ? 'is-popular' : ''}" data-plan-id="${plan.id}">
              ${plan.isPopular ? `<span class="popular-badge">${plan.badgeText}</span>` : ''}

              <header class="plan-header">
                <h2 class="plan-name">${plan.name}</h2>
                <p class="plan-desc">${plan.description}</p>
              </header>

              <div class="price-block">
                <div class="price-main-row">
                  <span class="currency-symbol">$</span>
                  <span class="price-amount" data-price-el="${plan.id}">${initialPrice}</span>
                  <span class="billing-period" data-period-el="${plan.id}">
                    ${isYearly ? '/ month, billed yearly' : '/ month'}
                  </span>
                </div>
                <p class="annual-note ${isYearly ? 'has-savings' : ''}" data-note-el="${plan.id}">
                  ${
                    isYearly
                      ? `Billed $${annualTotal}/yr — save $${annualSavings}`
                      : `Or $${plan.yearlyPrice}/mo billed annually (save $${annualSavings}/yr)`
                  }
                </p>
              </div>

              <button
                type="button"
                class="plan-cta-btn ${plan.isPopular ? 'is-primary' : 'is-outline'}"
                data-select-plan="${plan.id}"
              >
                <span>${plan.ctaText}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>

              <div class="features-heading">What’s included</div>
              <ul class="feature-list">
                ${featuresHTML}
              </ul>
            </article>
          `;
        }).join('');
      }

      /* ----------------------------------------------------------------------
         4. Smooth Number Animation & Dynamic Billing Updates
         ---------------------------------------------------------------------- */
      function animatePriceValue(element, startValue, endValue, duration = 320) {
        if (!element) return;
        const planKey = element.dataset.priceEl;
        if (animationFrames[planKey]) {
          cancelAnimationFrame(animationFrames[planKey]);
        }

        const startTime = performance.now();

        function step(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic interpolation
          const eased = 1 - Math.pow(1 - progress, 3);
          const currentVal = Math.round(startValue + (endValue - startValue) * eased);
          element.textContent = currentVal;

          if (progress < 1) {
            animationFrames[planKey] = requestAnimationFrame(step);
          } else {
            element.textContent = endValue;
          }
        }

        animationFrames[planKey] = requestAnimationFrame(step);
      }

      function updateBillingMode(yearlyActive) {
        isYearly = yearlyActive;

        // Update Switch ARIA & Active Labels
        billingToggle.setAttribute('aria-checked', String(isYearly));
        labelMonthly.classList.toggle('is-active', !isYearly);
        labelYearly.classList.toggle('is-active', isYearly);

        PRICING_PLANS.forEach((plan) => {
          const priceEl = document.querySelector(`[data-price-el="${plan.id}"]`);
          const periodEl = document.querySelector(`[data-period-el="${plan.id}"]`);
          const noteEl = document.querySelector(`[data-note-el="${plan.id}"]`);
          const tablePriceEl = document.querySelector(`[data-table-price="${plan.id}"]`);

          const targetPrice = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
          const currentDisplayed = parseInt(priceEl.textContent, 10) || targetPrice;
          const annualTotal = plan.yearlyPrice * 12;
          const annualSavings = (plan.monthlyPrice - plan.yearlyPrice) * 12;

          animatePriceValue(priceEl, currentDisplayed, targetPrice);

          if (periodEl) {
            periodEl.textContent = isYearly ? '/ month, billed yearly' : '/ month';
          }

          if (noteEl) {
            noteEl.classList.toggle('has-savings', isYearly);
            noteEl.textContent = isYearly
              ? `Billed $${annualTotal}/yr — save $${annualSavings}`
              : `Or $${plan.yearlyPrice}/mo billed annually (save $${annualSavings}/yr)`;
          }

          if (tablePriceEl) {
            tablePriceEl.textContent = `$${targetPrice} / mo`;
          }
        });
      }

      billingToggle.addEventListener('click', () => {
        updateBillingMode(!isYearly);
      });

      labelMonthly.addEventListener('click', () => {
        if (isYearly) updateBillingMode(false);
      });

      labelYearly.addEventListener('click', () => {
        if (!isYearly) updateBillingMode(true);
      });

      /* ----------------------------------------------------------------------
         5. Render Feature Comparison Matrix
         ---------------------------------------------------------------------- */
      function formatCellContent(value) {
        if (value === true) {
          return `<span class="table-check" aria-label="Included">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </span>`;
        }
        if (value === false) {
          return `<span class="table-dash" aria-label="Not included">&mdash;</span>`;
        }
        return value;
      }

      function renderComparisonTable() {
        comparisonTbody.innerHTML = COMPARISON_SECTIONS.map((section) => {
          const categoryHeader = `
            <tr class="category-row">
              <td colspan="4">${section.category}</td>
            </tr>
          `;

          const rowsHTML = section.rows
            .map(
              (row) => `
              <tr>
                <td>${row.feature}</td>
                <td>${formatCellContent(row.basic)}</td>
                <td class="col-highlight-cell">${formatCellContent(row.standard)}</td>
                <td>${formatCellContent(row.premium)}</td>
              </tr>
            `
            )
            .join('');

          return categoryHeader + rowsHTML;
        }).join('');
      }

      /* ----------------------------------------------------------------------
         6. Render Interactive FAQ Accordion
         ---------------------------------------------------------------------- */
      function renderFAQAccordion() {
        faqList.innerHTML = FAQ_ITEMS.map((item, idx) => {
          const isFirstOpen = idx === 0;
          return `
            <div class="faq-item ${isFirstOpen ? 'is-open' : ''}">
              <button
                type="button"
                class="faq-trigger"
                aria-expanded="${isFirstOpen}"
                aria-controls="faq-panel-${idx}"
                id="faq-trigger-${idx}"
              >
                <span>${item.question}</span>
                <span class="faq-icon-wrap" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div
                id="faq-panel-${idx}"
                class="faq-panel"
                role="region"
                aria-labelledby="faq-trigger-${idx}"
              >
                <div class="faq-panel-inner">
                  <p class="faq-answer">${item.answer}</p>
                </div>
              </div>
            </div>
          `;
        }).join('');

        // Event delegation for accordion expand/collapse
        faqList.addEventListener('click', (e) => {
          const trigger = e.target.closest('.faq-trigger');
          if (!trigger) return;

          const faqItem = trigger.closest('.faq-item');
          const currentlyOpen = faqItem.classList.contains('is-open');

          faqItem.classList.toggle('is-open', !currentlyOpen);
          trigger.setAttribute('aria-expanded', String(!currentlyOpen));
        });
      }

      /* ----------------------------------------------------------------------
         7. Interactive Plan Selection Modal
         ---------------------------------------------------------------------- */
      function openPlanModal(planId) {
        const plan = PRICING_PLANS.find((p) => p.id === planId);
        if (!plan) return;

        const activeRate = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
        const annualSavings = isYearly ? (plan.monthlyPrice - plan.yearlyPrice) * 12 : 0;

        modalBillingBadge.textContent = isYearly ? 'Yearly Billing (20% Off)' : 'Monthly Billing';
        modalPlanTitle.textContent = `Start with CloudPulse ${plan.name}`;
        summaryTierName.textContent = `${plan.name} Plan`;
        summaryCycle.textContent = isYearly ? 'Annual (Billed Yearly)' : 'Monthly';
        summarySavings.textContent = isYearly ? `$${annualSavings} / yr saved` : '$0 (Switch to Yearly to save 20%)';
        summaryTotal.textContent = isYearly
          ? `$${activeRate * 12} / year ($${activeRate}/mo)`
          : `$${activeRate} / month`;

        modalSuccessNote.classList.remove('is-visible');
        modalConfirmBtn.disabled = false;
        modalConfirmBtn.textContent = 'Start 14-Day Free Trial';

        modalBackdrop.hidden = false;
        void modalBackdrop.offsetWidth;
        modalBackdrop.classList.add('is-open');
        modalCloseBtn.focus();
      }

      function closePlanModal() {
        modalBackdrop.classList.remove('is-open');
        setTimeout(() => {
          modalBackdrop.hidden = true;
        }, 240);
      }

      plansGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-select-plan]');
        if (btn) {
          openPlanModal(btn.dataset.selectPlan);
        }
      });

      modalConfirmBtn.addEventListener('click', () => {
        modalSuccessNote.classList.add('is-visible');
        modalConfirmBtn.disabled = true;
        modalConfirmBtn.textContent = 'Trial Activated ✓';
      });

      modalCloseBtn.addEventListener('click', closePlanModal);
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closePlanModal();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalBackdrop.hidden) {
          closePlanModal();
        }
      });

      // Initialize All Sections
      renderPricingCards();
      renderComparisonTable();
      renderFAQAccordion();
    });