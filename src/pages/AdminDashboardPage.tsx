import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import RiskBadge from '../components/RiskBadge';
import styles from '../styles/AdminDashboardPage.module.css';
import { createProfile, fetchProfiles, updateProfile, ElderlyProfile, ProfileInput } from '../api/admin';

const defaultForm: ProfileInput = {
  name: '',
  age: '',
  gender: 'Female',
  location: '',
  familyContact: '',
  appetite: '',
  mood: 'Neutral',
  mobility: 'Stable',
  sleepQuality: 'Good',
  lonelinessScore: 10,
  notes: '',
};

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultForm);
  const [profiles, setProfiles] = useState<ElderlyProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedProfile = profiles.find((profile) => profile.id === selectedProfileId) ?? null;
  const lastEntry = profiles[0];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProfiles();
        setProfiles(data);
      } catch (err) {
        setError('Unable to load saved profiles.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleChange = (field: keyof ProfileInput, value: string | number) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSelectExisting = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const profileId = event.target.value;
    setSelectedProfileId(profileId);

    if (!profileId) {
      setForm(defaultForm);
      return;
    }

    const profile = profiles.find((item) => item.id === profileId);
    if (profile) {
      setForm({
        name: profile.name,
        age: profile.age,
        gender: profile.gender,
        location: profile.location,
        familyContact: profile.familyContact,
        appetite: profile.appetite,
        mood: profile.mood,
        mobility: profile.mobility,
        sleepQuality: profile.sleepQuality,
        lonelinessScore: profile.lonelinessScore,
        notes: profile.notes,
      });
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.age.trim() || !form.familyContact.trim()) {
      setError('Name, age, and family contact are required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        ...form,
        location: form.location.trim() || 'Not specified',
      };

      let savedProfile: ElderlyProfile;
      if (selectedProfileId) {
        savedProfile = await updateProfile(selectedProfileId, payload);
        setProfiles((current) => current.map((profile) => (profile.id === selectedProfileId ? savedProfile : profile)));
      } else {
        savedProfile = await createProfile(payload);
        setProfiles((current) => [savedProfile, ...current]);
      }

      setForm(defaultForm);
      setSelectedProfileId('');
    } catch (err) {
      setError(selectedProfileId ? 'Unable to update profile. Please try again.' : 'Unable to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const summaryText = useMemo(
    () =>
      lastEntry
        ? `Latest entry for ${lastEntry.name}: ${lastEntry.risk} risk, score ${lastEntry.lonelinessScore}.`
        : 'Add the first geriatric profile to begin tracking care needs and loneliness risk.',
    [lastEntry],
  );

  return (
    <div className={styles.adminPage}>
      <section className={styles.headerSection}>
        <div>
          <span className={styles.subTitle}>NGO Admin Dashboard</span>
          <h1>Elder Management & Assessment</h1>
          <p>
            Manage elderly profiles and conduct daily assessments. Add new elders here, then use the Input Panel
            to record their daily activities and wellbeing data.
          </p>
        </div>
        <Card className={styles.summaryCard}>
          <div className={styles.cardHeader}>
            <h3>Elder Database Summary</h3>
            <button 
              className={styles.quickActionButton}
              onClick={() => navigate('/input')}
            >
              📝 Start Assessment
            </button>
          </div>
          <div className={styles.statsGrid}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>{profiles.length}</span>
              <span className={styles.statLabel}>Total Elders</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {profiles.filter(p => p.risk === 'High').length}
              </span>
              <span className={styles.statLabel}>High Risk</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {profiles.filter(p => p.risk === 'Medium').length}
              </span>
              <span className={styles.statLabel}>Medium Risk</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>
                {profiles.filter(p => p.risk === 'Low').length}
              </span>
              <span className={styles.statLabel}>Low Risk</span>
            </div>
          </div>
          <p className={styles.summaryText}>
            {lastEntry
              ? `Latest entry for ${lastEntry.name}: ${lastEntry.risk} risk, score ${lastEntry.lonelinessScore}.`
              : 'Add the first geriatric profile to begin tracking care needs and loneliness risk.'
            }
          </p>
        </Card>
      </section>

      <section className={styles.bodyGrid}>
        <Card title="Add/Edit Elder Profile" className={styles.formCard}>
          <div className={styles.formHeader}>
            <h3>👴 Elder Information</h3>
            <p>Create new elder profiles or edit existing ones. These profiles will be available for daily assessments in the Input Panel.</p>
          </div>

          {error ? <p className={styles.errorMessage}>{error}</p> : null}

          <form className={styles.profileForm} onSubmit={handleSave}>
            <div className={styles.formSection}>
              <h4>Profile Selection</h4>
              <label>
                Select existing elder to edit (or leave blank to create new)
                <select value={selectedProfileId} onChange={handleSelectExisting}>
                  <option value="">➕ Create a new elder profile</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.name} • {profile.location} • {profile.age} years
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.formSection}>
              <h4>📋 Basic Information</h4>
              <div className={styles.fieldGroup}>
                <label>
                  Full Name *
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => handleChange('name', event.target.value)}
                    placeholder="Enter elder's full name"
                    required
                  />
                </label>
                <label>
                  Age *
                  <input
                    type="number"
                    min="60"
                    value={form.age}
                    onChange={(event) => handleChange('age', event.target.value)}
                    placeholder="e.g. 78"
                    required
                  />
                </label>
              </div>

              <div className={styles.fieldGroup}>
                <label>
                  Gender
                  <select value={form.gender} onChange={(event) => handleChange('gender', event.target.value)}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label>
                  Location
                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => handleChange('location', event.target.value)}
                    placeholder="Home address or facility name"
                  />
                </label>
              </div>
            </div>

            <div className={styles.formSection}>
              <h4>👨‍👩‍👧‍👦 Family & Contact</h4>
              <label>
                Primary Family Contact *
                <input
                  type="text"
                  value={form.familyContact}
                  onChange={(event) => handleChange('familyContact', event.target.value)}
                  placeholder="Family member name and phone number"
                  required
                />
              </label>
            </div>

            <div className={styles.formSection}>
              <h4>🏥 Initial Health Assessment</h4>
              <div className={styles.fieldGroup}>
                <label>
                  Appetite
                  <select value={form.appetite} onChange={(event) => handleChange('appetite', event.target.value)}>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </label>
                <label>
                  Mobility
                  <select value={form.mobility} onChange={(event) => handleChange('mobility', event.target.value)}>
                    <option value="Stable">Stable</option>
                    <option value="Reduced">Reduced</option>
                    <option value="Limited">Limited</option>
                  </select>
                </label>
              </div>

              <div className={styles.fieldGroup}>
                <label>
                  Current Mood
                  <select value={form.mood} onChange={(event) => handleChange('mood', event.target.value)}>
                    <option value="Positive">Positive</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Low">Low</option>
                  </select>
                </label>
                <label>
                  Sleep Quality
                  <select value={form.sleepQuality} onChange={(event) => handleChange('sleepQuality', event.target.value)}>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </label>
              </div>

              <label>
                Initial Loneliness Score (5-20)
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={form.lonelinessScore}
                  onChange={(event) => handleChange('lonelinessScore', Number(event.target.value))}
                />
                <span className={styles.rangeValue}>{form.lonelinessScore}/20</span>
              </label>
            </div>

            <div className={styles.formSection}>
              <h4>📝 Initial Notes</h4>
              <label className={styles.fullWidth}>
                Care Notes & Observations
                <textarea
                  value={form.notes}
                  onChange={(event) => handleChange('notes', event.target.value)}
                  placeholder="Enter initial care notes, medical conditions, or special requirements"
                  rows={4}
                />
              </label>
            </div>

            <div className={styles.actionsRow}>
              <Button type="submit" disabled={saving} className={styles.saveButton}>
                {saving ? '💾 Saving...' : selectedProfileId ? '🔄 Update Profile' : '➕ Add Elder'}
              </Button>
              {selectedProfileId && (
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setSelectedProfileId('');
                    setForm(defaultForm);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </Card>

        <div className={styles.activityPanel}>
          <Card title="Elder Profiles Database" className={styles.recentCard}>
            <div className={styles.panelHeader}>
              <h3>📊 Registered Elders</h3>
              <p>These profiles are available for daily assessments in the Input Panel</p>
            </div>

            {loading ? (
              <p>Loading elder profiles…</p>
            ) : profiles.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>👴</div>
                <h4>No elders registered yet</h4>
                <p>Use the form to add your first elder profile. Once added, you'll be able to select them for daily assessments.</p>
              </div>
            ) : (
              <div className={styles.entryList}>
                {profiles.map((profile) => (
                  <div
                    key={profile.id}
                    className={`${styles.entryItem} ${selectedProfileId === profile.id ? styles.selectedEntry : ''}`}
                  >
                    <div className={styles.entryContent}>
                      <div className={styles.entryMain}>
                        <h4>{profile.name}</h4>
                        <p>{profile.age} years • {profile.location || 'Location not specified'}</p>
                        <p className={styles.contactInfo}>Contact: {profile.familyContact}</p>
                      </div>
                      <div className={styles.entryMeta}>
                        <RiskBadge risk={profile.risk} />
                        <span className={styles.dateInfo}>{new Date(profile.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className={styles.entryActions}>
                      <button
                        type="button"
                        className={styles.editButton}
                        onClick={() => handleSelectExisting({ target: { value: profile.id } } as React.ChangeEvent<HTMLSelectElement>)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className={styles.assessButton}
                        onClick={() => navigate(`/input?elder=${profile.id}`)}
                      >
                        📝 Assess
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Assessment Workflow" className={styles.workflowCard}>
            <div className={styles.workflowSteps}>
              <div className={styles.step}>
                <div className={styles.stepNumber}>1</div>
                <div className={styles.stepContent}>
                  <h4>Add Elder Profile</h4>
                  <p>Create profiles for elderly individuals in your care program.</p>
                </div>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>2</div>
                <div className={styles.stepContent}>
                  <h4>Go to Input Panel</h4>
                  <p>Use the navigation to access the daily assessment form.</p>
                </div>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>3</div>
                <div className={styles.stepContent}>
                  <h4>Select Elder</h4>
                  <p>Choose from registered elders to record their daily activities.</p>
                </div>
              </div>
              <div className={styles.step}>
                <div className={styles.stepNumber}>4</div>
                <div className={styles.stepContent}>
                  <h4>Complete Assessment</h4>
                  <p>Fill out the 5-step assessment to generate risk analysis.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
