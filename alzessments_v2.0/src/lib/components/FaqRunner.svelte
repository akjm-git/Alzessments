<script lang="ts">
  import { FAQ_ITEMS, FAQ_OPTIONS } from '../instruments/faq';
  import type { AnswerMap } from '../types';

  let { oncomplete }: { oncomplete: (answers: AnswerMap) => void } = $props();

  let index = $state(0);
  let answers = $state<AnswerMap>({});
  let item = $derived(FAQ_ITEMS[index]);
  let progress = $derived(`${index + 1} of ${FAQ_ITEMS.length}`);

  function choose(optionIndex: number) {
    answers[item.id] = optionIndex;

    if (index < FAQ_ITEMS.length - 1) {
      index += 1;
    } else {
      oncomplete({ ...answers });
    }
  }
</script>

<section class="card">
  <p class="eyebrow" aria-live="polite">Functional Activities Questionnaire · {progress}</p>
  <h2>{item.prompt}</h2>
  <p class="muted">Rate the assessee's ability on this task.</p>

  <div class="options">
    {#each FAQ_OPTIONS as option, optionIndex}
      <button type="button" class="option" onclick={() => choose(optionIndex)}>
        {option.label}
      </button>
    {/each}
  </div>
</section>
