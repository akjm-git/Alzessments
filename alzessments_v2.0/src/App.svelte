<script lang="ts">
  import FaqRunner from './lib/components/FaqRunner.svelte';
  import { createUser, signIn } from './lib/auth';
  import { db, type Assessment } from './lib/db';
  import { faqBand, scoreFaq } from './lib/scoring/faq';
  import { currentUser } from './lib/stores/session';
  import type { AnswerMap, Score } from './lib/types';

  type View = 'auth' | 'faq' | 'result' | 'history';

  let view = $state<View>('auth');
  let username = $state('');
  let password = $state('');
  let authError = $state('');
  let busy = $state(false);
  let result = $state<Score | null>(null);
  let history = $state<Assessment[]>([]);

  async function authenticate(mode: 'signin' | 'create') {
    authError = '';
    busy = true;

    try {
      const user =
        mode === 'signin'
          ? await signIn(username, password)
          : await createUser(username, password);

      currentUser.set(user);
      password = '';
      result = null;
      view = 'faq';
    } catch (error) {
      authError = error instanceof Error ? error.message : 'Something went wrong.';
    } finally {
      busy = false;
    }
  }

  function handleSignIn(event: SubmitEvent) {
    event.preventDefault();
    void authenticate('signin');
  }

  async function completeFaq(answers: AnswerMap) {
    const score = scoreFaq(answers);
    result = score;

    if ($currentUser) {
      await db.assessments.add({
        userId: $currentUser.id,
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
    if (!$currentUser) {
      return;
    }

    const rows = await db.assessments.where('userId').equals($currentUser.id).toArray();
    rows.sort((a, b) => b.takenAt.localeCompare(a.takenAt));
    history = rows;
    view = 'history';
  }

  function startFaq() {
    result = null;
    view = 'faq';
  }

  function signOut() {
    currentUser.set(null);
    result = null;
    history = [];
    username = '';
    password = '';
    authError = '';
    view = 'auth';
  }
</script>

<main>
  <header>
    <div>
      <h1>Alzessments</h1>
      <p class="eyebrow">v2 scaffold · FAQ vertical slice</p>
    </div>

    {#if $currentUser}
      <div class="session">
        <span>{$currentUser.username}</span>
        <button type="button" class="ghost" onclick={signOut}>Sign out</button>
      </div>
    {/if}
  </header>

  {#if view === 'auth'}
    <section class="card">
      <h2>Sign in or create an account</h2>
      <p class="muted">
        Local prototype. Accounts and scores stay in this browser's IndexedDB.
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
            Create account
          </button>
        </div>
      </form>
    </section>
  {:else if view === 'faq'}
    {#if $currentUser}
      <FaqRunner oncomplete={completeFaq} />
    {/if}
  {:else if view === 'result' && result}
    <section class="card">
      <p class="eyebrow">FAQ result</p>
      <p class="score">{result.total}<span>/{result.max}</span></p>
      <p class="band band-{result.band.key}">{result.band.label}</p>
      <p class="muted">
        A score of 9 or more is treated as indicating functional difficulty. This threshold
        is inherited from v1 and still needs clinical review.
      </p>

      <div class="actions">
        <button type="button" onclick={showHistory}>View history</button>
        <button type="button" class="secondary" onclick={startFaq}>Take FAQ again</button>
      </div>
    </section>
  {:else if view === 'history'}
    <section class="card">
      <p class="eyebrow">FAQ history</p>

      {#if history.length === 0}
        <p class="muted">No previous scores yet.</p>
      {:else}
        <ul class="history">
          {#each history as entry}
            <li>
              <span>{new Date(entry.takenAt).toLocaleString()}</span>
              <strong>{entry.total}/{entry.max}</strong>
              <span class="band band-{entry.band}">{faqBand(entry.total).label}</span>
            </li>
          {/each}
        </ul>
      {/if}

      <div class="actions">
        <button type="button" onclick={startFaq}>Take FAQ again</button>
        <button type="button" class="secondary" onclick={() => (view = 'result')}>
          Back to result
        </button>
      </div>
    </section>
  {/if}
</main>
