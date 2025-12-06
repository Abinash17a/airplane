import React, { useState } from 'react';
import './App.css'; // Import the new CSS file

const initialFormState = {
  gender: 'Male',
  customer_type: 'Loyal Customer',
  type_of_travel: 'Business travel',
  age: 35,
  departure_delay_in_minutes: 5,
  arrival_delay_in_minutes: 0,
  baggage_handling: 4,
  checkin_service: 4,
  inflight_wifi: 4,
  departure_arrival_time: 4,
  ease_of_online_booking: 3,
  gate_location: 3,
  food_and_drink: 4,
  online_boarding: 4,
  seat_comfort: 5,
  inflight_entertainment: 3,
  onboard_service: 4,
  leg_room_service: 3,
  inflight_service: 3,
  cleanliness: 4,
  flight_distance: 1000,
  class_business: 1,
  class_eco: 0,
  class_eco_plus: 0
};

interface PredictionResult {
  prediction: string;
  success: boolean;
  raw?: Record<string, unknown>;
}

export default function App() {
  const [form, setForm] = useState(initialFormState);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e:any) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleToggleClass = (cls) => {
    setForm((prev) => ({
      ...prev,
      class_business: cls === 'business' ? 1 : 0,
      class_eco: cls === 'eco' ? 1 : 0,
      class_eco_plus: cls === 'eco_plus' ? 1 : 0,
    }));
  };

  const submit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server returned ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialFormState);
    setResult(null);
    setError(null);
  };

  const isSatisfied = result && result.prediction === 'satisfied';
  const predictionText = result?.prediction ? result.prediction.charAt(0).toUpperCase() + result.prediction.slice(1) : '';

  return (
    <div className="app-container">
      <div className="main-card">
        <header className="header-section">
          <div>
            <h1 className="header-title">✈️ Airline Satisfaction — Demo</h1>
            <p className="header-subtitle">Enter passenger details to get model prediction</p>
          </div>
          <div className="text-right">
            <span className="badge">ML Model: Pickle</span>
          </div>
        </header>

        <form onSubmit={submit} className="form-grid">
          {/* Left column: core fields */}
          <div className="space-y-4">
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="form-select">
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Customer Type</label>
              <select name="customer_type" value={form.customer_type} onChange={handleChange} className="form-select">
                <option>Loyal Customer</option>
                <option>Disloyal Customer</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Type of Travel</label>
              <select name="type_of_travel" value={form.type_of_travel} onChange={handleChange} className="form-select">
                <option>Business travel</option>
                <option>Personal Travel</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Age</label>
              <input type="number" name="age" value={form.age} onChange={handleChange} className="form-input" min="0" max="100" />
            </div>

            <div className="form-group">
              <label className="form-label">Flight Distance (km)</label>
              <input type="number" name="flight_distance" value={form.flight_distance} onChange={handleChange} className="form-input" min="10" />
            </div>

            <div className="form-group">
              <label className="form-label">Class</label>
              <div className="class-buttons">
                <button type="button" onClick={() => handleToggleClass('business')} className={`class-button ${form.class_business ? 'active' : ''}`}>
                  Business
                </button>
                <button type="button" onClick={() => handleToggleClass('eco_plus')} className={`class-button ${form.class_eco_plus ? 'active' : ''}`}>
                  Eco Plus
                </button>
                <button type="button" onClick={() => handleToggleClass('eco')} className={`class-button ${form.class_eco ? 'active' : ''}`}>
                  Eco
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Departure Delay (min)</label>
              <input type="number" name="departure_delay_in_minutes" value={form.departure_delay_in_minutes} onChange={handleChange} className="form-input" min="0" />
            </div>

            <div className="form-group">
              <label className="form-label">Arrival Delay (min)</label>
              <input type="number" name="arrival_delay_in_minutes" value={form.arrival_delay_in_minutes} onChange={handleChange} className="form-input" min="0" />
            </div>

            <div className="action-buttons">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                ) : null}
                Predict
              </button>

              <button type="button" onClick={handleReset} className="btn-secondary">Reset</button>
            </div>

            {error ? <p className="error-message">Error: {error}</p> : null}
          </div>

          {/* Right column: ratings & results */}
          <div className="space-y-4">
            <div className="ratings-container">
              <h3 className="ratings-title">Service Ratings (Scale 0-5)</h3>

              <div className="rating-grid">
                {[
                  ['inflight_wifi', 'Inflight WiFi'],
                  ['departure_arrival_time', 'Departure/Arrival Time'],
                  ['ease_of_online_booking', 'Ease of Booking'],
                  ['gate_location', 'Gate Location'],
                  ['food_and_drink', 'Food & Drink'],
                  ['online_boarding', 'Online Boarding'],
                  ['seat_comfort', 'Seat Comfort'],
                  ['inflight_entertainment', 'Entertainment'],
                  ['onboard_service', 'On-board Service'],
                  ['leg_room_service', 'Leg Room'],
                  ['inflight_service', 'Inflight Service'],
                  ['cleanliness', 'Cleanliness'],
                  ['baggage_handling', 'Baggage Handling'],
                  ['checkin_service', 'Check-in Service']
                ].map(([key, label]) => (
                  <div key={key} className="form-group" style={{ marginBottom: 0 }}>
                    <label className="rating-item-label">{label}</label>
                    <input
                      type="range"
                      name={key}
                      min="0"
                      max="5"
                      value={form[key] ?? 3}
                      onChange={handleChange}
                      className="rating-input"
                    />
                    <div className="rating-value">{form[key] ?? 3}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="result-container">
              <h3 className="result-title">Prediction Result:</h3>

              {!result && !loading ? (
                <div className="loading-message">No prediction yet — fill form and click <strong>Predict</strong>.</div>
              ) : null}

              {loading ? (
                <div className="loading-message">
                  Predicting...
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                </div>
              ) : null}

              {result ? (
                <div className="result-details">
                  <div className="result-main">
                    <div>
                      <div className="prediction-text">{predictionText}</div>
                      <div className="prediction-status">Success: {String(result.success)}</div>
                    </div>
                    <div>
                      <svg className={`result-icon ${isSatisfied ? 'icon-satisfied' : 'icon-dissatisfied'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        {isSatisfied ? (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /> // Checkmark for satisfied
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /> // X or Warning for dissatisfied
                        )}
                      </svg>
                    </div>
                  </div>

                  {result.raw ? (
                    <pre className="raw-data-pre">{JSON.stringify(result.raw, null, 2)}</pre>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="tip-text">
              Tip: Make sure your Flask server is running at <code>http://localhost:5000/predict</code>.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}