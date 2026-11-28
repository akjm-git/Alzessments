<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import FaqRunner from './lib/components/FaqRunner.svelte';
  import ScoreChart from './lib/components/ScoreChart.svelte';
  import { createAssessor, signInAssessor } from './lib/auth';
  import { db, type Assessment, type Patient } from './lib/db';
  import { INSTRUMENTS } from './lib/instruments';
  import { faqBand, scoreFaq } from './lib/scoring/faq';
  import { currentAssessor } from './lib/stores/session';
  import type { AnswerMap, InstrumentId, Score } from './lib/types';

  type View = 'auth' | 'patients' | 'patient' | 'faq' | 'result' | 'history';

  let view = $state<View>('auth');
  let username = $state('');
  let password = $state('');
  let authError = $state('');
  let busy = $state(false);

  let patients = $state<Patient[]>([]);
  let selectedPatient = $state<Patient | null>(null);
  let newPatientName = $state('');
  let newPatientDob = $state('');
  let patientError = $state('');
  let patientSheetOpen = $state(false);
  let userMenuOpen = $state(false);
  let deleteTarget = $state<Patient | null>(null);
  let deleteError = $state('');

  let result = $state<Score | null>(null);
  let history = $state<Assessment[]>([]);
  let faqHistory = $derived(history.filter((entry) => entry.instrument === 'FAQ'));

  async function authenticate(mode: 'signin' | 'create') {
    authError = '';
    busy = true;

    try {
      const assessor =
        mode === 'signin'
          ? await signInAssessor(username, password)
          : await createAssessor(username, password);

      currentAssessor.set(assessor);
      password = '';
      selectedPatient = null;
      result = null;
      history = [];
      await loadPatients(assessor.id);
      view = 'patients';
    } catch (error) {
      authError = error instanceof Error ? error.message : 'Something went wrong.';
    } finally {
      busy = false;
    }
  }

  async function loadPatients(assessorId?: number) {
    const id = assessorId ?? $currentAssessor?.id;
    if (!id) {
      patients = [];
      return;
    }

    patients = await db.patients.where('assessorId').equals(id).sortBy('name');
  }

  function handleSignIn(event: SubmitEvent) {
    event.preventDefault();
    void authenticate('signin');
  }

  async function addPatient(event: SubmitEvent) {
    event.preventDefault();
    patientError = '';

    const name = newPatientName.trim();
    if (!name) {
      patientError = 'Patient name is required.';
      return;
    }
    if (!$currentAssessor) {
      return;
    }

    try {
      await db.patients.add({
        assessorId: $currentAssessor.id,
        name,
        dob: newPatientDob || undefined,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      patientError = error instanceof Error ? error.message : 'Could not add patient.';
      return;
    }

    newPatientName = '';
    newPatientDob = '';
    patientSheetOpen = false;
    await loadPatients($currentAssessor.id);
  }

  function openPatientSheet() {
    patientError = '';
    newPatientName = '';
    newPatientDob = '';
    patientSheetOpen = true;
  }

  function closePatientSheet() {
    patientSheetOpen = false;
    patientError = '';
  }

  function askDeletePatient(patient: Patient) {
    deleteError = '';
    deleteTarget = patient;
  }

  function cancelDeletePatient() {
    deleteTarget = null;
    deleteError = '';
  }

  async function confirmDeletePatient() {
    const patient = deleteTarget;
    if (!patient) {
      return;
    }

    try {
      // Remove the patient together with every score recorded against them.
      await db.transaction('rw', db.patients, db.assessments, async () => {
        await db.assessments.where('patientId').equals(patient.id).delete();
        await db.patients.delete(patient.id);
      });
    } catch (error) {
      deleteError = error instanceof Error ? error.message : 'Could not delete patient.';
      return;
    }

    if (selectedPatient?.id === patient.id) {
      selectedPatient = null;
      result = null;
      history = [];
    }

    deleteTarget = null;
    await loadPatients($currentAssessor?.id);
  }

  function toggleUserMenu() {
    userMenuOpen = !userMenuOpen;
  }

  function handleWindowClick(event: MouseEvent) {
    if (!userMenuOpen) {
      return;
    }
    if (event.target instanceof Element && event.target.closest('.user-menu')) {
      return;
    }
    userMenuOpen = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') {
      return;
    }
    if (userMenuOpen) {
      userMenuOpen = false;
      return;
    }
    if (deleteTarget) {
      cancelDeletePatient();
      return;
    }
    if (patientSheetOpen) {
      closePatientSheet();
    }
  }

  function openPatient(patient: Patient) {
    selectedPatient = patient;
    result = null;
    history = [];
    view = 'patient';
  }

  function startInstrument(id: InstrumentId) {
    if (id !== 'FAQ' || !selectedPatient) {
      return;
    }

    result = null;
    view = 'faq';
  }

  async function completeFaq(answers: AnswerMap) {
    const score = scoreFaq(answers);
    result = score;

    if ($currentAssessor && selectedPatient) {
      await db.assessments.add({
        assessorId: $currentAssessor.id,
        patientId: selectedPatient.id,
        instrument: 'FAQ',
        total: score.total,
        max: score.max,
        band: score.band.key,
        takenAt: new Date().toISOString(),
        answers,
      });
    }

    view = 'result';
  }

  async function showHistory() {
    if (!selectedPatient) {
      return;
    }

    const rows = await db.assessments
      .where('patientId')
      .equals(selectedPatient.id)
      .toArray();

    rows.sort((a, b) => b.takenAt.localeCompare(a.takenAt));
    history = rows;
    view = 'history';
  }

  function backToPatient() {
    result = null;
    view = 'patient';
  }

  function startFaq() {
    startInstrument('FAQ');
  }

  function goPatients() {
    selectedPatient = null;
    result = null;
    history = [];
    view = 'patients';
    void loadPatients();
  }

  function signOut() {
    currentAssessor.set(null);
    patients = [];
    selectedPatient = null;
    newPatientName = '';
    newPatientDob = '';
    result = null;
    history = [];
    username = '';
    password = '';
    authError = '';
    patientError = '';
    patientSheetOpen = false;
    userMenuOpen = false;
    deleteTarget = null;
    deleteError = '';
    view = 'auth';
  }
</script>

<svelte:window onkeydown={handleKeydown} onclick={handleWindowClick} />

<main>
  <header>
    <div>
      <h1>Alzessments</h1>
      <p class="eyebrow">v2 scaffold · assessor / patient model</p>
    </div>

    {#if $currentAssessor}
      <div class="session">
        {#if view === 'faq' || view === 'result'}
          <button type="button" class="ghost" onclick={goPatients}>Patients</button>
        {/if}

        <div class="user-menu">
          <button
            type="button"
            class="user-trigger"
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            onclick={toggleUserMenu}
          >
            {$currentAssessor.username}
          </button>

          {#if userMenuOpen}
            <div class="user-menu-popover" role="menu" aria-label="Account menu">
              <button
                type="button"
                class="menu-item"
                role="menuitem"
                onclick={signOut}
              >
                Sign out
              </button>
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </header>

  {#if view === 'auth'}
    <section class="card">
      <h2>Assessor sign in</h2>
      <p class="muted">
        Local prototype. The signed-in account is the assessor; patients and scores are
        stored in this browser's IndexedDB.
      </p>

      <form onsubmit={handleSignIn}>
        <label>
          Username
          <input bind:value={username} autocomplete="username" required />
        </label>
        <label>
          Password
          <input
            type="password"
            bind:value={password}
            autocomplete="current-password"
            required
          />
        </label>

        {#if authError}
          <p class="error" role="alert">{authError}</p>
        {/if}

        <div class="actions">
          <button type="submit" disabled={busy}>Sign in</button>
          <button
            type="button"
            class="secondary"
            disabled={busy}
            onclick={() => void authenticate('create')}
          >
            Create assessor account
          </button>
        </div>
      </form>
    </section>
  {:else if view === 'patients'}
    <section class="card">
      <div class="card-heading">
        <div>
          <p class="eyebrow">Assessor home</p>
          <h2>Your patients</h2>
        </div>
        <button type="button" onclick={openPatientSheet}>Add patient</button>
      </div>

      {#if patients.length === 0}
        <p class="muted">No patients yet. Use Add patient to create one.</p>
      {:else}
        <ul class="patient-list">
          {#each patients as patient (patient.id)}
            <li>
              <div>
                <strong>{patient.name}</strong>
                {#if patient.dob}
                  <span class="muted">DOB {patient.dob}</span>
                {/if}
              </div>
              <div class="row-actions">
                <button
                  type="button"
                  class="icon-button"
                  aria-label="Delete {patient.name}"
                  title="Delete patient"
                  onclick={() => askDeletePatient(patient)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 7h16" />
                    <path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
                    <path d="M6.5 7l.75 12.15A1.75 1.75 0 0 0 9 20.9h6a1.75 1.75 0 0 0 1.75-1.75L17.5 7" />
                    <path d="M10.5 11v6M13.5 11v6" />
                  </svg>
                </button>
                <button
                  type="button"
                  class="secondary"
                  onclick={() => openPatient(patient)}
                >
                  Open
                </button>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </section>

    {#if patientSheetOpen}
      <button
        type="button"
        class="sheet-backdrop"
        aria-label="Close add patient form"
        onclick={closePatientSheet}
        transition:fade={{ duration: 150 }}
      ></button>

      <div
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-patient-title"
        transition:fly={{ x: 320, duration: 200 }}
      >
        <div class="sheet-header">
          <div>
            <p class="eyebrow">New record</p>
            <h2 id="add-patient-title">Add patient</h2>
          </div>
          <button
            type="button"
            class="sheet-close"
            aria-label="Close add patient form"
            onclick={closePatientSheet}
          >
            ×
          </button>
        </div>

        <form onsubmit={addPatient}>
          <label>
            Name
            <input bind:value={newPatientName} required />
          </label>
          <label>
            Date of birth (optional)
            <input type="date" bind:value={newPatientDob} />
          </label>

          {#if patientError}
            <p class="error" role="alert">{patientError}</p>
          {/if}

          <div class="actions">
            <button type="submit">Add patient</button>
            <button type="button" class="secondary" onclick={closePatientSheet}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    {/if}

    {#if deleteTarget}
      <button
        type="button"
        class="sheet-backdrop"
        aria-label="Cancel patient deletion"
        onclick={cancelDeletePatient}
        transition:fade={{ duration: 150 }}
      ></button>

      <div
        class="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-patient-title"
        aria-describedby="delete-patient-body"
        transition:fade={{ duration: 150 }}
      >
        <p class="eyebrow">Delete patient</p>
        <h2 id="delete-patient-title">Delete {deleteTarget.name}?</h2>
        <p id="delete-patient-body" class="muted">
          The patient and all assessment scores saved for them will be removed. This cannot
          be undone.
        </p>

        {#if deleteError}
          <p class="error" role="alert">{deleteError}</p>
        {/if}

        <div class="actions">
          <button type="button" class="danger" onclick={confirmDeletePatient}>
            Delete patient
          </button>
          <button type="button" class="secondary" onclick={cancelDeletePatient}>
            Cancel
          </button>
        </div>
      </div>
    {/if}
  {:else if view === 'patient' && selectedPatient}
    <nav class="page-nav">
      <button
        type="button"
        class="back-button"
        aria-label="Back to patients"
        title="Back to patients"
        onclick={goPatients}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
    </nav>

    <section class="card">
      <p class="eyebrow">Patient</p>
      <h2>{selectedPatient.name}</h2>
      {#if selectedPatient.dob}
        <p class="muted">Date of birth: {selectedPatient.dob}</p>
      {/if}
      <p class="muted">Choose an assessment for this patient.</p>

      <div class="actions">
        <button type="button" class="secondary" onclick={showHistory}>
          View history
        </button>
      </div>
    </section>

    <section class="instruments">
      {#each INSTRUMENTS as instrument (instrument.id)}
        <article class="card instrument">
          <div>
            <p class="eyebrow">{instrument.shortName} · max {instrument.max}</p>
            <h2>{instrument.name}</h2>
            <p class="muted">{instrument.description}</p>
          </div>
          {#if instrument.implemented}
            <button type="button" onclick={() => startInstrument(instrument.id)}>
              Start
            </button>
          {:else}
            <button type="button" disabled>Coming next</button>
          {/if}
        </article>
      {/each}
    </section>
  {:else if view === 'faq' && selectedPatient}
    <p class="muted">Assessing <strong>{selectedPatient.name}</strong> with the FAQ.</p>
    <FaqRunner oncomplete={completeFaq} />
  {:else if view === 'result' && result}
    <section class="card">
      <p class="eyebrow">FAQ result · {selectedPatient?.name}</p>
      <p class="score">{result.total}<span>/{result.max}</span></p>
      <p class="band band-{result.band.key}">{result.band.label}</p>
      <p class="muted">
        A score of 9 or more is treated as indicating functional difficulty. This threshold
        is inherited from v1 and still needs clinical review.
      </p>

      <div class="actions">
        <button type="button" onclick={showHistory}>View history</button>
        <button type="button" class="secondary" onclick={backToPatient}>
          Patient home
        </button>
        <button type="button" class="secondary" onclick={startFaq}>Take FAQ again</button>
      </div>
    </section>
  {:else if view === 'history' && selectedPatient}
    <nav class="page-nav">
      <button
        type="button"
        class="back-button"
        aria-label="Back to patient"
        title="Back to patient"
        onclick={backToPatient}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
    </nav>

    <section class="card">
      <p class="eyebrow">FAQ history · {selectedPatient.name}</p>

      {#if faqHistory.length === 0}
        <p class="muted">No previous FAQ scores for this patient yet.</p>
      {:else}
        <div class="chart">
          <p class="eyebrow">Dependency over assessments</p>
          <ScoreChart points={faqHistory} />
          {#if faqHistory.length > 8}
            <p class="muted">Showing the 8 most recent of {faqHistory.length} scores.</p>
          {/if}
        </div>

        <ul class="history">
          {#each faqHistory as entry}
            <li>
              <span>{new Date(entry.takenAt).toLocaleString()}</span>
              <strong>{entry.total}/{entry.max}</strong>
              <span class="band band-{entry.band}">{faqBand(entry.total).label}</span>
            </li>
          {/each}
        </ul>
      {/if}

      <div class="actions">
        <button type="button" class="secondary" onclick={startFaq}>Take FAQ again</button>
      </div>
    </section>
  {/if}
</main>
