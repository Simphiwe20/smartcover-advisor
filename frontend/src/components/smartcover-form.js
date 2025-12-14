import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

/* =========================
   CONFIG (DEMO ONLY)
========================= */

const API_BASE = 'http://localhost:3000';

/* =========================
   COMPONENT
========================= */

class SmartCoverForm extends LitElement {

  static properties = {
    result: { type: Object },
    loading: { type: Boolean }
  };

  static styles = css`
    :host {
      display: flex;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #eef2f7, #f9fafb);
      font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      padding: 40px;
      box-sizing: border-box;
    }

    .card {
      width: 100%;
      max-width: 420px;
      background: #fff;
      border-radius: 14px;
      padding: 26px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.08);
    }

    h2 {
      margin: 0 0 6px;
      text-align: center;
      color: #1f2937;
    }

    .subtitle {
      text-align: center;
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 22px;
    }

    .field {
      margin-bottom: 14px;
    }

    label {
      font-size: 0.85rem;
      font-weight: 500;
      display: block;
      margin-bottom: 6px;
      color: #374151;
    }

    select, input {
      width: 100%;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid #d1d5db;
      font-size: 0.9rem;
    }

    button {
      width: 100%;
      margin-top: 18px;
      padding: 12px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(135deg, #2563eb, #3b82f6);
      color: white;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }

    button:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .result {
      margin-top: 22px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 10px;
      border-left: 4px solid #3b82f6;
    }

    .result h3 {
      margin: 0 0 8px;
    }

    .badge {
      display: inline-block;
      margin-top: 8px;
      padding: 4px 10px;
      font-size: 0.75rem;
      border-radius: 999px;
      background: #e0e7ff;
      color: #1e40af;
      font-weight: 600;
    }

    .loading {
      text-align: center;
      margin-top: 16px;
      color: #2563eb;
      font-weight: 600;
    }
  `;

  constructor() {
    super();
    this.result = null;
    this.loading = false;
  }

  /* =========================
     LOCATION
  ========================= */

  async getLocation() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        }),
        () => resolve(null)
      );
    });
  }

  /* =========================
     OPENAI CALL (DEMO)
  ========================= */

  async getAIExplanation(form, location, product) {
    const prompt = `
You are an insurance advisor AI.

User details:
- Age: ${form.age}
- Travels: ${form.travels}
- Home owner: ${form.homeOwner}
- Dependents: ${form.dependents}
- Location: ${location ? `${location.latitude}, ${location.longitude}` : 'Not provided'}

Recommended product: ${product}

Give a short, friendly explanation in plain English.
`;

    const res = await fetch(`${API_BASE}/api/smartcover/explain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt })
    });

    const data = await res.json();
    console.log("data: ", data)
    return data || 'AI explanation unavailable.';
  }

  /* =========================
     MAIN ACTION
  ========================= */

  async match() {
    this.loading = true;
    this.result = null;

    const form = {
      travels: this.shadowRoot.getElementById('travels').value === 'true',
      homeOwner: this.shadowRoot.getElementById('homeOwner').value === 'true',
      dependents: this.shadowRoot.getElementById('dependents').value === 'true',
      age: Number(this.shadowRoot.getElementById('age').value)
    };

    const location = await this.getLocation();

    // Rule-based backend
    const res = await fetch(`${API_BASE}/api/smartcover/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    const ruleResult = await res.json();

    // AI explanation
    const aiExplanation = await this.getAIExplanation(
      form,
      location,
      ruleResult.recommendedProduct
    );

    this.result = {
      ...ruleResult,
      explanation: aiExplanation
    };

    console.log("this.result: ", this.result)

    this.loading = false;
  }

  /* =========================
     UI
  ========================= */

  render() {
    return html`
      <div class="card">
        <h2>SmartCover Advisor</h2>
        <p class="subtitle">
          AI-powered insurance recommendations made simple
        </p>

        <div class="field">
          <label>Do you travel?</label>
          <select id="travels">
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div class="field">
          <label>Do you own a home?</label>
          <select id="homeOwner">
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div class="field">
          <label>Do you have dependents?</label>
          <select id="dependents">
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div class="field">
          <label>Your age</label>
          <input id="age" type="number" value="30" />
        </div>

        <button @click=${this.match} ?disabled=${this.loading}>
          ${this.loading ? 'Analyzing...' : 'Get Recommendation'}
        </button>

        ${this.loading
        ? html`<div class="loading">AI is analysing your profile...</div>`
        : ''}

        ${this.result
        ? html`
              <div class="result">
                <h3>${this.result.recommendedProduct}</h3>
                <p><strong>Estimated Premium:</strong> ${this.result.estimatedPremium}</p>
                <p><strong>Risk Level:</strong> ${this.result.riskLevel}</p>
                <span class="badge">AI-assisted recommendation</span>
                <p>${this.result.explanation.explanation}</p>
              </div>
            `
        : ''}
      </div>
    `;
  }
}

customElements.define('smartcover-form', SmartCoverForm);
