<script setup lang="ts">
const props = defineProps<{
  open: boolean
  activityCode: string
  modeLabel: string
  responseSummary: string
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const session = useSessionStore()
const cancelButton = ref<HTMLButtonElement | null>(null)

// If the event goes live while the dialog is open, close immediately so live responses cannot be wiped.
watch(
  () => props.open && session.timerPhase !== 'countdown',
  (locked) => {
    if (locked) emit('close')
  },
)

watch(
  () => props.open,
  async (visible) => {
    if (!visible) return
    await nextTick()
    cancelButton.value?.focus()
  },
  { flush: 'post' },
)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) emit('close')
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md rounded-2xl border border-divider bg-surface p-5 shadow-lg"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="wipe-cohort-title"
      aria-describedby="wipe-cohort-desc"
    >
      <div class="flex items-start gap-3">
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-[#BA1A1A]">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
          </svg>
        </span>
        <div>
          <h2 id="wipe-cohort-title" class="m-0 text-lg font-medium leading-6 text-on-surface">
            Wipe pre-show test data?
          </h2>
          <p id="wipe-cohort-desc" class="mt-2 text-sm leading-5 text-muted">
            This will permanently delete <strong class="font-medium text-on-surface">{{ responseSummary }}</strong> and reset the leaderboard for cohort
            <strong class="font-medium text-on-surface">{{ activityCode }}</strong> ({{ modeLabel }}).
          </p>
          <p class="mt-2 text-xs leading-4 text-subtle">
            Scoped to cohort {{ activityCode }} only. Other cohorts and activities are not affected. This action cannot be undone.
          </p>
        </div>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button
          ref="cancelButton"
          type="button"
          class="inline-flex h-10 items-center rounded-full border border-outline bg-surface px-4 text-sm font-medium text-on-surface hover:bg-hover-fill"
          @click="emit('close')"
        >
          Cancel
        </button>
        <button
          type="button"
          class="inline-flex h-10 items-center rounded-full bg-[#BA1A1A] px-4 text-sm font-medium text-white hover:bg-[#93000A]"
          @click="emit('confirm')"
        >
          Wipe cohort data
        </button>
      </div>
    </div>
  </div>
</template>
