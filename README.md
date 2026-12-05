# Retail Credit FOIR Desk — Loan EMI & Eligibility Calculator

An interactive retail credit underwriting web application designed to evaluate borrower debt-service affordability, Fixed Obligation to Income Ratio (FOIR) compliance, and year-by-year principal runoff on a reducing-balance basis.

## Live Demo
**[Launch Retail Credit FOIR Desk](https://chidambarkulkarni-code.github.io/Retail-Credit-FOIR-Desk/)**

## Key Features
* **Product-Specific Policy Presets:** One-click underwriting presets with standard retail banking FOIR thresholds:
  * **Home Loan:** 8.75% p.a. | 20 Years | 60% FOIR Cap
  * **Loan Against Property (LAP):** 10.25% p.a. | 15 Years | 55% FOIR Cap
  * **Personal Loan:** 13.50% p.a. | 5 Years | 50% FOIR Cap
* **Debt-Service Headroom & FOIR Meter:** Factors in net monthly income and existing monthly EMIs to compute total FOIR, remaining safe EMI capacity, and dynamic sanction status (Standard Norms, Borderline Sign-Off, or Policy Breach).
* **Principal vs. Interest Breakdown:** Real-time calculation of total interest payable and visual principal-to-interest share bar.
* **Yearly Amortization & Runoff Milestone:** Full reducing-balance repayment schedule highlighting the exact year the borrower crosses the **50%+ principal repaid** milestone.
* **Analyst-Ready CSV Export:** One-click download (`foir_amortization_schedule.csv`) formatted with raw numeric values for offline modeling in Excel or Python.

## Underwriting Formulas Used
* **Reducing-Balance EMI:**
  $$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$
  *(where $P$ = Principal, $r$ = monthly interest rate, and $n$ = tenure in months)*
* **Total FOIR (%):**
  $$\text{FOIR} = \left( \frac{\text{Existing Monthly EMIs} + \text{Proposed EMI}}{\text{Net Monthly Income}} \right) \times 100$$
* **Available EMI Headroom:**
  $$\text{Max Safe EMI} = \max\left(0,\ (\text{Net Monthly Income} \times \text{Policy Cap \%}) - \text{Existing Monthly EMIs}\right)$$

## Tech Stack
* **Frontend:** Semantic HTML5, CSS3 (Custom Properties, CSS Grid, `IBM Plex Mono` tabular numerals)
* **Logic & Export:** Vanilla JavaScript (ES6+), Blob API for client-side CSV generation

## Project Structure
```text
Retail-Credit-FOIR-Desk/
├── index.html      # Dashboard layout, preset controls, and KPI summary cards
├── style.css       # Responsive banking-desk styling and milestone row indicators
├── script.js       # Reducing-balance math, FOIR risk engine, and CSV exporter
└── README.md       # Project documentation
