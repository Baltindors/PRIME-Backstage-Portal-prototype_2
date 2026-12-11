<script setup lang="ts">
const session = useSessionStore()

const registrationOptions = [
  { value: '15', label: '15 min' },
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: 'custom', label: 'Custom' },
] as const

const adjustments = [
  { label: '+1 Min', seconds: 60, tone: 'plus', name: 'Add 1 minute' },
  { label: '+5 Min', seconds: 300, tone: 'plus', name: 'Add 5 minutes' },
  { label: '−1 Min', seconds: -60, tone: 'minus', name: 'Remove 1 minute' },
  { label: '−5 Min', seconds: -300, tone: 'minus', name: 'Remove 5 minutes' },
] as const

function toLocalInput(date: Date) {
  const part = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}T${part(date.getHours())}:${part(date.getMinutes())}`
}

const initialRegMinutes = Math.round(session.registrationWindowSeconds / 60)
const presetRegValues = ['15', '30', '45'] as const
const initialRegPreset = presetRegValues.includes(String(initialRegMinutes) as typeof presetRegValues[number])
  ? String(initialRegMinutes)
  : 'custom'

const startAt = ref(toLocalInput(new Date(Date.now() - 15 * 60 * 1000)))
const registrationWindow = ref(initialRegPreset)
const customWindow = ref(initialRegPreset === 'custom' ? initialRegMinutes : 20)
const programLength = ref(Math.round(session.programDurationSeconds / 60))

const clock = computed(() => {
  const total = Math.max(0, session.sessionTimer)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const part = (value: number) => String(value).padStart(2, '0')
  return `${part(hours)}:${part(minutes)}:${part(seconds)}`
})

const isStandbyRollIn = computed(() => (
  session.timerPhase === 'countdown' && session.sessionTimer > 0 && session.sessionTimer <= 10
))

const isRegistrationWindow = computed(() => (
  session.timerPhase === 'countdown'
  && session.sessionTimer > 10
  && session.sessionTimer <= session.registrationWindowSeconds
))

const isWrapWarning = computed(() => (
  session.timerPhase === 'live' && session.sessionTimer > 0 && session.sessionTimer <= 10
))

const phaseBadgeLabel = computed(() => {
  if (session.timerPhase === 'countdown') {
    if (isStandbyRollIn.value) return 'Standby'
    if (isRegistrationWindow.value) return 'Registration'
    return 'Pre-Show'
  }
  if (session.timerPhase === 'live') return 'On Air'
  return 'Wrap'
})

const phaseBadgeClass = computed(() => {
  if (session.timerPhase === 'countdown') {
    if (isRegistrationWindow.value) return 'bg-[#38BDF8]/20 text-[#7DD3FC]'
    return 'bg-[#F59E0B]/20 text-[#FFD54F]'
  }
  if (session.timerPhase === 'live') return 'bg-[#BA1A1A]/25 text-[#FF8A80]'
  return 'bg-white/10 text-[#9AA0A6]'
})

const phaseLabel = computed(() => {
  if (session.timerPhase === 'countdown') {
    if (session.timerPaused) return isRegistrationWindow.value ? 'REGISTRATION • HOLD' : 'PRE-SHOW • HOLD'
    if (isStandbyRollIn.value) return 'STANDBY • GOING LIVE IN'
    if (isRegistrationWindow.value) return 'REGISTRATION OPEN • T-MINUS TO AIR'
    return 'PRE-SHOW • T-MINUS TO AIR'
  }
  if (session.timerPhase === 'live') {
    if (session.timerPaused) return 'ON AIR • HOLD'
    return 'ON AIR • TIME REMAINING'
  }
  return 'WRAP • PROGRAM COMPLETE'
})

const phaseTone = computed(() => {
  if (session.timerPhase === 'countdown') {
    if (isStandbyRollIn.value) return 'text-[#FFD54F]'
    if (isRegistrationWindow.value) return 'text-[#7DD3FC]'
    return 'text-[#FFB74D]'
  }
  if (session.timerPhase === 'live') return 'text-[#FF8A80]'
  return 'text-[#9AA0A6]'
})

const barColor = computed(() => {
  if (session.timerPhase === 'countdown') {
    if (isStandbyRollIn.value) return 'bg-[#F59E0B]'
    if (isRegistrationWindow.value) return 'bg-[#38BDF8]'
    return 'bg-[#E8710A]'
  }
  if (session.timerPhase === 'live') return 'bg-[#BA1A1A]'
  return 'bg-[#5F6368]'
})

const progress = computed(() => {
  if (session.timerPhase === 'countdown') {
    const total = isRegistrationWindow.value
      ? Math.max(1, session.registrationWindowSeconds)
      : Math.max(1, session.countdownTotalSeconds)
    return Math.min(100, Math.max(0, (session.sessionTimer / total) * 100))
  }
  if (session.timerPhase === 'live') {
    const total = Math.max(1, session.programDurationSeconds)
    return Math.min(100, Math.max(0, (session.sessionTimer / total) * 100))
  }
  return 0
})

function formatWallTime(ms: number) {
  return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

const scheduleMilestones = computed(() => {
  const now = Date.now()
  const remainingMs = Math.max(0, session.sessionTimer) * 1000
  const regMs = session.registrationWindowSeconds * 1000
  const progMs = session.programDurationSeconds * 1000

  let showtimeMs: number
  let hardOutMs: number
  if (session.timerPhase === 'countdown') {
    showtimeMs = now + remainingMs
    hardOutMs = showtimeMs + progMs
  }
  else if (session.timerPhase === 'live') {
    hardOutMs = now + remainingMs
    showtimeMs = hardOutMs - progMs
  }
  else {
    hardOutMs = now
    showtimeMs = hardOutMs - progMs
  }
  const doorsOpenMs = showtimeMs - regMs

  return {
    doorsOpen: formatWallTime(doorsOpenMs),
    showtime: formatWallTime(showtimeMs),
    hardOut: formatWallTime(hardOutMs),
  }
})

const programMinutes = computed(() => Math.round(session.programDurationSeconds / 60))
const registrationMinutes = computed(() => Math.round(session.registrationWindowSeconds / 60))

const subLine = computed(() => {
  if (session.timerPaused) {
    if (session.timerPhase === 'countdown') {
      return isRegistrationWindow.value ? 'Registration countdown on hold.' : 'Countdown on hold.'
    }
    return 'Stage clock on hold.'
  }
  if (session.timerPhase === 'countdown') {
    if (isStandbyRollIn.value) {
      return `Standby all positions — ON AIR (${programMinutes.value} min) starts automatically at zero.`
    }
    if (isRegistrationWindow.value) {
      return `Doors open (${registrationMinutes.value} min reg) · Showtime at ${scheduleMilestones.value.showtime} · Hard out ${scheduleMilestones.value.hardOut}.`
    }
    return `Doors open at ${scheduleMilestones.value.doorsOpen} (${registrationMinutes.value} min reg) · Showtime at ${scheduleMilestones.value.showtime}.`
  }
  if (session.timerPhase === 'live') {
    if (isWrapWarning.value) return `Hard out in ${session.sessionTimer}s — prepare to wrap.`
    return `Hard out at ${scheduleMilestones.value.hardOut}.`
  }
  return 'Hard out reached. Program complete.'
})

function togglePause() {
  session.setTimerPaused(!session.timerPaused)
}

function restart() {
  const minutes = Number(programLength.value)
  const safe = Number.isFinite(minutes) ? Math.min(480, Math.max(5, Math.round(minutes))) : 60
  programLength.value = safe

  const rawReg = registrationWindow.value === 'custom' ? Number(customWindow.value) : Number(registrationWindow.value)
  const safeReg = Number.isFinite(rawReg) ? Math.min(180, Math.max(1, Math.round(rawReg))) : 15
  if (registrationWindow.value === 'custom') customWindow.value = safeReg

  const start = new Date(startAt.value)
  const startMs = Number.isNaN(start.getTime()) ? Date.now() : start.getTime()
  session.configureSchedule(startMs, safe, safeReg)
}

function adjust(seconds: number) {
  session.adjustSessionTimer(seconds)
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 xl:h-full xl:min-h-0 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] xl:gap-6">
    <section
      aria-labelledby="master-title"
      class="flex min-h-[280px] flex-col gap-4 rounded-[20px] bg-[#1A1C1E] px-4 py-5 text-[#E3E2E6] transition-shadow sm:gap-[18px] sm:px-7 sm:py-6 xl:min-h-0"
      :class="isStandbyRollIn && !session.timerPaused ? 'ring-2 ring-[#F59E0B]/80' : ''"
    >
      <div class="flex items-center justify-between gap-2">
        <h1 id="master-title" class="m-0 text-sm font-medium leading-5 tracking-[0.1em] text-[#C4C6D0]">
          MASTER CLOCK
        </h1>
        <span
          class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em]"
          :class="phaseBadgeClass"
        >
          {{ phaseBadgeLabel }}
        </span>
      </div>

      <div class="flex min-h-0 flex-1 flex-col justify-center gap-2.5">
        <span class="inline-flex items-center gap-2.5 text-[15px] font-bold leading-5 tracking-[0.12em]" :class="phaseTone">
          <span
            v-if="session.timerPhase === 'live' && !session.timerPaused"
            class="pulse"
            aria-hidden="true"
          />
          <span
            v-else-if="isStandbyRollIn && !session.timerPaused"
            class="pulse pulse-amber"
            aria-hidden="true"
          />
          <span
            v-else-if="isRegistrationWindow"
            class="h-2.5 w-2.5 shrink-0 rounded-full bg-[#38BDF8]"
            aria-hidden="true"
          />
          <span
            v-else-if="session.timerPhase === 'countdown'"
            class="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E8710A]"
            aria-hidden="true"
          />
          {{ phaseLabel }}
        </span>

        <div v-if="isStandbyRollIn" class="flex flex-col gap-3">
          <div class="flex items-baseline gap-4">
            <span
              role="timer"
              aria-live="assertive"
              class="font-mono text-[clamp(64px,18vw,136px)] font-bold leading-none text-[#FFD54F] tabular-nums"
            >
              {{ session.sessionTimer }}
            </span>
            <span class="font-mono text-xl font-medium text-[#C4C6D0] tabular-nums sm:text-2xl">
              T−{{ clock }}
            </span>
          </div>
          <div class="grid grid-cols-10 gap-1.5" aria-hidden="true">
            <span
              v-for="pip in 10"
              :key="pip"
              class="h-2.5 rounded-sm transition-colors duration-200"
              :class="pip <= session.sessionTimer ? 'bg-[#F59E0B]' : 'bg-[#3A3D42]'"
            />
          </div>
        </div>

        <span
          v-else
          role="timer"
          class="max-w-full font-mono text-[clamp(40px,14vw,116px)] font-medium leading-none tracking-[-0.01em] text-white tabular-nums"
        >
          {{ session.timerPhase === 'countdown' ? `T−${clock}` : clock }}
        </span>

        <span class="text-[15px] leading-[22px] text-[#A9ACB4]">{{ subLine }}</span>
        <div v-if="!isStandbyRollIn" aria-hidden="true" class="mt-1.5 h-2 overflow-hidden rounded bg-[#3A3D42]">
          <div class="h-2 rounded transition-[width] duration-300" :class="barColor" :style="{ width: `${progress}%` }" />
        </div>

        <dl class="mt-2 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.04] p-2.5 sm:gap-3 sm:p-3">
          <div
            class="rounded-lg px-2 py-1.5 transition-colors"
            :class="isRegistrationWindow ? 'bg-[#38BDF8]/15 ring-1 ring-[#38BDF8]/50' : ''"
          >
            <dt class="text-[11px] font-medium uppercase tracking-[0.06em] text-[#9AA0A6]">
              Doors / Reg
            </dt>
            <dd class="mt-0.5 font-mono text-sm font-semibold tabular-nums" :class="isRegistrationWindow ? 'text-[#7DD3FC]' : 'text-[#E3E2E6]'">
              {{ scheduleMilestones.doorsOpen }}
            </dd>
            <dd class="text-[11px] text-[#9AA0A6]">
              {{ registrationMinutes }} min window
            </dd>
          </div>
          <div
            class="rounded-lg px-2 py-1.5 transition-colors"
            :class="session.timerPhase === 'live' ? 'bg-[#BA1A1A]/20 ring-1 ring-[#FF8A80]/40' : ''"
          >
            <dt class="text-[11px] font-medium uppercase tracking-[0.06em] text-[#9AA0A6]">
              Showtime
            </dt>
            <dd class="mt-0.5 font-mono text-sm font-semibold tabular-nums" :class="session.timerPhase === 'live' ? 'text-[#FF8A80]' : 'text-[#E3E2E6]'">
              {{ scheduleMilestones.showtime }}
            </dd>
            <dd class="text-[11px] text-[#9AA0A6]">
              {{ programMinutes }} min live
            </dd>
          </div>
          <div
            class="rounded-lg px-2 py-1.5 transition-colors"
            :class="session.timerPhase === 'ended' ? 'bg-white/10 ring-1 ring-white/25' : ''"
          >
            <dt class="text-[11px] font-medium uppercase tracking-[0.06em] text-[#9AA0A6]">
              Hard Out
            </dt>
            <dd class="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#E3E2E6]">
              {{ scheduleMilestones.hardOut }}
            </dd>
            <dd class="text-[11px] text-[#9AA0A6]">
              Program wrap
            </dd>
          </div>
        </dl>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3.5">
        <button type="button" class="text-btn" :aria-pressed="session.timerPaused" @click="togglePause">
          <svg v-if="!session.timerPaused" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
          <svg v-else aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          {{ session.timerPaused ? 'Resume clock' : 'Hold clock' }}
        </button>
      </div>
    </section>

    <section aria-labelledby="ctrl-title" class="panel flex min-h-0 flex-col gap-4 overflow-visible px-4 py-5 sm:px-[22px] xl:overflow-auto">
      <div class="flex flex-col gap-0.5">
        <h2 id="ctrl-title" class="m-0 text-lg font-medium leading-6">
          Timer configuration
        </h2>
        <span class="text-[13px] leading-[18px] text-muted">Pre-filled from the program record. One start — the clock works out the phase from this device’s time.</span>
      </div>

      <div class="mt-1.5 grid grid-cols-1 gap-x-3 gap-y-[18px] sm:grid-cols-2">
        <div class="field sm:col-span-2">
          <label for="start-at" class="field-label">Program Start Date/Time</label>
          <input id="start-at" v-model="startAt" class="field-input has-icon" type="datetime-local">
          <svg class="caret" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="#44474E">
            <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z" />
          </svg>
        </div>
        <div class="field">
          <label for="reg-window" class="field-label">Registration Window</label>
          <select id="reg-window" v-model="registrationWindow" class="field-input">
            <option v-for="option in registrationOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
          <svg class="caret" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="#44474E">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </div>
        <div class="field">
          <label for="length" class="field-label">Total Program Length</label>
          <input id="length" v-model.number="programLength" class="field-input has-suffix" type="number" inputmode="numeric" min="5" max="480">
          <span class="suffix">minutes</span>
        </div>
        <div v-if="registrationWindow === 'custom'" class="field sm:col-span-2">
          <label for="reg-custom" class="field-label">Custom registration window</label>
          <input id="reg-custom" v-model.number="customWindow" class="field-input has-suffix" type="number" inputmode="numeric" min="1" max="180">
          <span class="suffix">minutes</span>
        </div>
      </div>

      <button type="button" class="big-btn" @click="restart">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
        Restart Timer from Schedule
      </button>

      <div class="flex flex-col gap-2.5 border-t border-divider pt-3.5">
        <span class="text-sm font-medium leading-5">Live adjustments</span>
        <div role="group" aria-label="Adjust the running timer" class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <button
            v-for="item in adjustments"
            :key="item.label"
            type="button"
            class="adj"
            :class="item.tone"
            :aria-label="item.name"
            @click="adjust(item.seconds)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.panel {
  background: #ffffff;
  border: 1px solid #c4c6d0;
  border-radius: 16px;
}

.field {
  position: relative;
}

.field-input {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 56px;
  box-sizing: border-box;
  padding: 0 16px;
  border: 1px solid #74777f;
  border-radius: 8px;
  background: #ffffff;
  font: inherit;
  font-size: 16px;
  color: #1a1c1e;
  outline: none;
  appearance: none;
}

.field-input:hover {
  border-color: #1a1c1e;
}

.field-input:focus {
  border: 2px solid #0a56d0;
  padding: 0 15px;
}

select.field-input:focus {
  padding-right: 43px;
}

.field-input.has-suffix:focus {
  padding-right: 83px;
}

.field-input.has-icon:focus {
  padding-right: 43px;
}

select.field-input {
  padding-right: 44px;
  cursor: pointer;
}

.field-input.has-suffix {
  padding-right: 84px;
}

.field-input.has-icon {
  padding-right: 44px;
}

.field-input[type='datetime-local']::-webkit-calendar-picker-indicator {
  position: absolute;
  top: 0;
  right: 8px;
  width: 36px;
  height: 100%;
  margin: 0;
  padding: 0;
  opacity: 0;
  cursor: pointer;
}

.field:focus-within .field-label {
  color: #0a56d0;
}

.field-label {
  position: absolute;
  top: -9px;
  left: 12px;
  padding: 0 4px;
  background: #ffffff;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: #44474e;
}

.caret {
  position: absolute;
  top: 16px;
  right: 12px;
  pointer-events: none;
}

.suffix {
  position: absolute;
  top: 18px;
  right: 16px;
  font-size: 15px;
  color: #44474e;
  pointer-events: none;
}

.big-btn {
  height: 64px;
  border: 0;
  border-radius: 16px;
  background: #0a56d0;
  color: #ffffff;
  font: inherit;
  font-size: 16px;
  line-height: 20px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  padding: 0 16px;
}

.big-btn:hover {
  background: #0849b3;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15);
}

.big-btn:focus-visible {
  outline: 3px solid #0a56d0;
  outline-offset: 3px;
}

.adj {
  height: 64px;
  border-radius: 16px;
  border: 1px solid #74777f;
  background: #ffffff;
  font: inherit;
  font-size: 20px;
  line-height: 24px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.adj.plus {
  color: #0a56d0;
}

.adj.minus {
  color: #ba1a1a;
}

.adj:hover {
  background: #f2f3f7;
}

.adj:active {
  background: #dae2ff;
}

.adj:focus-visible {
  outline: 3px solid #0a56d0;
  outline-offset: 3px;
}

.text-btn {
  height: 40px;
  width: fit-content;
  padding: 0 12px;
  border: 0;
  border-radius: 100px;
  background: #3a3d42;
  color: #e3e2e6;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.text-btn:hover {
  background: #4a4d52;
}

.pulse {
  position: relative;
  width: 10px;
  height: 10px;
  flex-shrink: 0;
  border-radius: 9999px;
  background: #ba1a1a;
}

.pulse::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: #ba1a1a;
  animation: timer-pulse 1.6s ease-out infinite;
}

.pulse-amber,
.pulse-amber::after {
  background: #f59e0b;
}

@keyframes timer-pulse {
  0% {
    transform: scale(1);
    opacity: 0.6;
  }

  100% {
    transform: scale(2.8);
    opacity: 0;
  }
}
</style>
