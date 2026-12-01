<script setup lang="ts">
const props = defineProps<{
  open: boolean
  tokenId: string | null
}>()

const emit = defineEmits<{
  close: []
}>()

const tokens = useAdminTokensStore()
const token = computed(() => tokens.tokens.find(item => item.id === props.tokenId) ?? null)
const cancelButton = ref<HTMLButtonElement | null>(null)

// Close if the token disappears or is already revoked, for example after a change in another tab.
watch(
  () => props.open && (token.value === null || token.value.status === 'revoked'),
  (stale) => {
    if (stale) emit('close')
  },
)

// Focus the safe choice so Enter does not revoke by accident.
watch(
  () => props.open && token.value !== null,
  async (visible) => {
    if (!visible) return
    await nextTick()
    cancelButton.value?.focus()
  },
  { flush: 'post' },
)

function confirm() {
  if (!token.value) return
  tokens.revokeToken(token.value.id)
  emit('close')
}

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
    v-if="open && token"
    class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-md rounded border border-[#dee2e6] bg-white p-5 shadow-lg"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="revoke-token-title"
      aria-describedby="revoke-token-description"
    >
      <h2 id="revoke-token-title" class="text-lg font-semibold text-[#212529]">Revoke this token?</h2>
      <p id="revoke-token-description" class="mt-3 text-sm text-[#495057]">
        <span class="font-semibold text-[#212529]">{{ token.label }}</span>
        (assigned to {{ token.owner }}) will stop working right away. This cannot be undone. To use the device again, issue a new token.
      </p>
      <p v-if="token.browser" class="mt-2 text-sm text-[#495057]">
        The {{ token.browser }} browser paired with this token will lose access.
      </p>
      <div class="mt-5 flex justify-end gap-2">
        <button
          ref="cancelButton"
          type="button"
          class="inline-flex h-9 items-center rounded border border-[#ced4da] px-3 text-sm font-semibold text-[#212529] hover:bg-[#f8f9fa]"
          @click="emit('close')"
        >
          Cancel
        </button>
        <button
          type="button"
          class="inline-flex h-9 items-center rounded bg-[#dc3545] px-3 text-sm font-semibold text-white hover:bg-[#bb2d3b]"
          @click="confirm"
        >
          Revoke token
        </button>
      </div>
    </div>
  </div>
</template>
