export type EventMode = 'individual' | 'teams' | 'categories' | 'catteams'

export type RoleId = 'av-tech' | 'moderator' | 'faculty' | 'program-manager'

export type TimerPhase = 'countdown' | 'live' | 'ended'

export type TabId =
  | 'master-timers'
  | 'program-flow'
  | 'slide-deck'
  | 'game-board'
  | 'poll-triggers'
  | 'active-qa'
  | 'leaderboard'
  | 'trivia-polls'
  | 'faculty-polls'
  | 'backstage-chat'
  | 'live-question'
  | 'rationale'
  | 'speaker-timer'
  | 'audience-analytics'
  | 'attendees'
  | 'event-notes'
  | 'ip-whitelist'

export type TabLayout = 'single' | 'split' | 'aside'

export interface TabView {
  w: string[]
  layout: TabLayout
}

export interface TabConfig {
  label: string
  view: TabView
}

export interface Role {
  id: RoleId
  title: string
  short: string
  desc: string
  toolsLine: string
  toolCount: number
  tabs: TabId[]
  def: TabId
  over: Partial<Record<TabId, TabView>>
  tabLabels?: Partial<Record<TabId, string>>
  badges?: Partial<Record<TabId, number>>
}

const ACTIVITY_CODE = '123LV26'
const STAFF_CODE = '4747'
const STAFF_ROLE_IDS: RoleId[] = ['av-tech', 'program-manager']
const STAGE_ROLE_IDS: RoleId[] = ['av-tech', 'moderator', 'faculty']
const STAGE_TIMER_SECONDS = 44 * 60 + 39

export const TABS: Record<TabId, TabConfig> = {
  'program-flow': { label: 'Program Flow', view: { w: ['cue'], layout: 'single' } },
  'slide-deck': { label: 'Slide Deck', view: { w: ['slides'], layout: 'single' } },
  'game-board': { label: 'Game Board', view: { w: ['grid'], layout: 'single' } },
  'poll-triggers': { label: 'Poll Triggers', view: { w: ['polls'], layout: 'single' } },
  'active-qa': { label: 'Active Q&A', view: { w: ['queue', 'approved'], layout: 'aside' } },
  'leaderboard': { label: 'Leaderboard', view: { w: ['leaderboard'], layout: 'single' } },
  'trivia-polls': { label: 'Trivia Polls', view: { w: ['trivia'], layout: 'single' } },
  'faculty-polls': { label: 'Polling Questions (View)', view: { w: ['polls'], layout: 'single' } },
  'backstage-chat': { label: 'Backstage Chat', view: { w: ['chat'], layout: 'single' } },
  'live-question': { label: 'Live Question', view: { w: ['question'], layout: 'single' } },
  'rationale': { label: 'Rationale & Citations', view: { w: ['rationale', 'citations'], layout: 'aside' } },
  'speaker-timer': { label: 'Speaker Timer', view: { w: ['speaker'], layout: 'single' } },
  'audience-analytics': { label: 'Audience Analytics', view: { w: ['analytics'], layout: 'single' } },
  'master-timers': { label: 'Master Stage Timers', view: { w: ['countdown'], layout: 'single' } },
  attendees: { label: 'Attendee Management', view: { w: ['roster'], layout: 'single' } },
  'event-notes': { label: 'Event Notes & Reporting', view: { w: ['notes'], layout: 'single' } },
  'ip-whitelist': { label: 'IP Whitelist', view: { w: ['whitelist'], layout: 'single' } },
}

export const ROLES: Role[] = [
  {
    id: 'av-tech',
    title: 'AV Tech / Stage Producer',
    short: 'AV Tech',
    desc: 'Control the master stage timers, run polls and the leaderboard, drive slides, and whitelist venue IPs.',
    toolsLine: 'Master Timers · Polling control · Q&A · Leaderboard · Slides · Flow · Chat · IP Whitelist',
    toolCount: 8,
    tabs: ['master-timers', 'poll-triggers', 'active-qa', 'leaderboard', 'slide-deck', 'program-flow', 'backstage-chat', 'ip-whitelist'],
    def: 'master-timers',
    over: {},
    tabLabels: {
      'poll-triggers': 'Polling & Gamification (Active Control)',
      'active-qa': 'Audience Q&A',
    },
    badges: {
      'backstage-chat': 3,
    },
  },
  {
    id: 'moderator',
    title: 'Session Moderator',
    short: 'Moderator',
    desc: 'Run audience Q&A, polls, the leaderboard, slides, program flow, and backstage chat. The stage clock follows the AV timer.',
    toolsLine: 'Audience Q&A · Polling · Leaderboard · Slides · Flow · Chat',
    toolCount: 6,
    tabs: ['poll-triggers', 'active-qa', 'leaderboard', 'slide-deck', 'program-flow', 'backstage-chat'],
    def: 'active-qa',
    over: {},
    tabLabels: {
      'poll-triggers': 'Polling & Gamification (Active Control)',
      'active-qa': 'Audience Q&A',
    },
    badges: {
      'backstage-chat': 3,
    },
  },
  {
    id: 'faculty',
    title: 'Medical Faculty / Speaker',
    short: 'Faculty',
    desc: 'Answer audience questions, review polls in view-only mode, and follow the slides, program flow, and backstage chat.',
    toolsLine: 'Faculty Q&A · Polling (view) · Slides · Program Flow · Chat',
    toolCount: 5,
    tabs: ['live-question', 'faculty-polls', 'slide-deck', 'program-flow', 'backstage-chat'],
    def: 'live-question',
    over: {},
    tabLabels: {
      'live-question': 'Faculty Q&A',
    },
    badges: {
      'backstage-chat': 3,
    },
  },
  {
    id: 'program-manager',
    title: 'CME Program Manager',
    short: 'Program Manager',
    desc: 'Manage attendees, take event notes, send the end-of-program report, and review faculty Q&A, polls, slides, program flow, and backstage chat.',
    toolsLine: 'Attendees · Notes & Reporting · Q&A · Polls · Slides · Flow · Chat',
    toolCount: 7,
    tabs: ['attendees', 'event-notes', 'live-question', 'faculty-polls', 'slide-deck', 'program-flow', 'backstage-chat'],
    def: 'attendees',
    over: {},
    tabLabels: {
      'live-question': 'Faculty Q&A (View)',
    },
    badges: {
      'backstage-chat': 3,
    },
  },
]

const EVENT_MODES: EventMode[] = ['individual', 'teams', 'categories', 'catteams']
const ROLE_IDS: RoleId[] = ['av-tech', 'moderator', 'faculty', 'program-manager']
const TIMER_PHASES: TimerPhase[] = ['countdown', 'live', 'ended']
const DEFAULT_PROGRAM_SECONDS = 60 * 60
const DEFAULT_REGISTRATION_SECONDS = 15 * 60
const SESSION_KEY = 'prime-portal-session'

interface PersistedSession {
  eventMode: EventMode | null
  activityCode: string | null
  roleId: RoleId | null
  userName: string
  staffCode: string
  sessionLive: boolean
  timerPhase: TimerPhase
  sessionTimer: number
  programDurationSeconds: number
  registrationWindowSeconds: number
  countdownTotalSeconds: number
  timerPaused: boolean
  activeTab: TabId | null
}

function findRole(roleId: string) {
  return ROLES.find(role => role.id === roleId) ?? null
}

function isEventMode(value: unknown): value is EventMode {
  return typeof value === 'string' && EVENT_MODES.includes(value as EventMode)
}

function isRoleId(value: unknown): value is RoleId {
  return typeof value === 'string' && ROLE_IDS.includes(value as RoleId)
}

function isTabId(value: unknown): value is TabId {
  return typeof value === 'string' && value in TABS
}

function isTimerPhase(value: unknown): value is TimerPhase {
  return typeof value === 'string' && TIMER_PHASES.includes(value as TimerPhase)
}

function readPersistedSession(): PersistedSession | null {
  if (typeof sessionStorage === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedSession>
    const role = isRoleId(parsed.roleId) ? findRole(parsed.roleId) : null
    const activeTab = isTabId(parsed.activeTab) && role?.tabs.includes(parsed.activeTab)
      ? parsed.activeTab
      : role?.def ?? null
    const sessionTimer = typeof parsed.sessionTimer === 'number' && parsed.sessionTimer >= 0 ? parsed.sessionTimer : 0
    const timerPhase: TimerPhase = isTimerPhase(parsed.timerPhase)
      ? parsed.timerPhase
      : (sessionTimer > 0 ? 'live' : 'ended')
    const programDurationSeconds = typeof parsed.programDurationSeconds === 'number' && parsed.programDurationSeconds > 0
      ? parsed.programDurationSeconds
      : DEFAULT_PROGRAM_SECONDS
    const registrationWindowSeconds = typeof parsed.registrationWindowSeconds === 'number' && parsed.registrationWindowSeconds > 0
      ? parsed.registrationWindowSeconds
      : DEFAULT_REGISTRATION_SECONDS
    const countdownTotalSeconds = typeof parsed.countdownTotalSeconds === 'number' && parsed.countdownTotalSeconds > 0
      ? parsed.countdownTotalSeconds
      : Math.max(10, sessionTimer)
    return {
      eventMode: isEventMode(parsed.eventMode) ? parsed.eventMode : null,
      activityCode: parsed.activityCode === ACTIVITY_CODE ? ACTIVITY_CODE : null,
      roleId: role?.id ?? null,
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
      staffCode: typeof parsed.staffCode === 'string' ? parsed.staffCode : '',
      sessionLive: timerPhase === 'live' && sessionTimer > 0,
      timerPhase,
      sessionTimer,
      programDurationSeconds,
      registrationWindowSeconds,
      countdownTotalSeconds,
      timerPaused: parsed.timerPaused === true,
      activeTab,
    }
  }
  catch {
    return null
  }
}

function isStageRole(roleId: RoleId) {
  return STAGE_ROLE_IDS.includes(roleId)
}

function timerFor(roleId: RoleId) {
  if (roleId === 'faculty') return 1200
  if (isStageRole(roleId)) return STAGE_TIMER_SECONDS
  return 300
}

export const useSessionStore = defineStore('session', () => {
  const saved = readPersistedSession()
  const eventMode = ref<EventMode | null>(saved?.eventMode ?? null)
  const activityCode = ref<string | null>(saved?.activityCode ?? null)
  const selectedRole = ref<Role | null>(saved?.roleId ? findRole(saved.roleId) : null)
  const userName = ref(saved?.userName ?? '')
  const staffCode = ref(saved?.staffCode ?? '')
  const sessionLive = ref(saved?.sessionLive ?? false)
  const timerPhase = ref<TimerPhase>(saved?.timerPhase ?? 'live')
  const sessionTimer = ref(saved?.sessionTimer ?? 0)
  const programDurationSeconds = ref(saved?.programDurationSeconds ?? DEFAULT_PROGRAM_SECONDS)
  const registrationWindowSeconds = ref(saved?.registrationWindowSeconds ?? DEFAULT_REGISTRATION_SECONDS)
  const countdownTotalSeconds = ref(saved?.countdownTotalSeconds ?? 10)
  const timerPaused = ref(saved?.timerPaused ?? false)
  const activeTab = ref<TabId | null>(saved?.activeTab ?? null)

  function setEventMode(mode: EventMode) {
    eventMode.value = mode
  }

  function validateActivityCode(code: string) {
    const accepted = code === ACTIVITY_CODE
    activityCode.value = accepted ? code : null
    return accepted
  }

  function matchesStaffCode(code: string) {
    return code === STAFF_CODE
  }

  function setRoleAndUser(roleId: string, name: string, code: string) {
    const role = findRole(roleId)
    const trimmedName = name.trim()
    const needsStaffCode = role !== null && STAFF_ROLE_IDS.includes(role.id)
    if (!role || !trimmedName || (needsStaffCode && code !== STAFF_CODE)) {
      return false
    }

    const previousRoleId = selectedRole.value?.id ?? null
    const keepStageClock = previousRoleId !== null && isStageRole(previousRoleId) && isStageRole(role.id)

    selectedRole.value = role
    userName.value = trimmedName
    staffCode.value = code
    if (!keepStageClock) {
      sessionLive.value = true
      timerPhase.value = 'live'
      sessionTimer.value = timerFor(role.id)
      programDurationSeconds.value = DEFAULT_PROGRAM_SECONDS
      registrationWindowSeconds.value = DEFAULT_REGISTRATION_SECONDS
      timerPaused.value = false
    }
    activeTab.value = role.def
    return true
  }

  function tickSessionTimer() {
    if (timerPaused.value) return
    if (timerPhase.value === 'countdown') {
      if (sessionTimer.value > 1) {
        sessionTimer.value -= 1
      }
      else {
        timerPhase.value = 'live'
        sessionLive.value = true
        sessionTimer.value = programDurationSeconds.value
      }
      return
    }
    if (timerPhase.value === 'live') {
      if (sessionTimer.value > 1) {
        sessionTimer.value -= 1
      }
      else {
        sessionTimer.value = 0
        timerPhase.value = 'ended'
        sessionLive.value = false
      }
    }
  }

  function configureSchedule(startMs: number, durationMinutes: number, registrationMinutes = 15) {
    const safeMinutes = Number.isFinite(durationMinutes) ? Math.min(480, Math.max(5, Math.round(durationMinutes))) : 60
    const safeRegMinutes = Number.isFinite(registrationMinutes) ? Math.min(180, Math.max(1, Math.round(registrationMinutes))) : 15
    const durationSec = safeMinutes * 60
    const now = Date.now()
    programDurationSeconds.value = durationSec
    registrationWindowSeconds.value = safeRegMinutes * 60
    timerPaused.value = false

    if (startMs > now) {
      const toStart = Math.max(1, Math.ceil((startMs - now) / 1000))
      timerPhase.value = 'countdown'
      sessionLive.value = false
      sessionTimer.value = toStart
      countdownTotalSeconds.value = toStart
    }
    else if (now < startMs + durationSec * 1000) {
      const remaining = Math.max(1, Math.round((startMs + durationSec * 1000 - now) / 1000))
      timerPhase.value = 'live'
      sessionLive.value = true
      sessionTimer.value = remaining
    }
    else {
      timerPhase.value = 'ended'
      sessionLive.value = false
      sessionTimer.value = 0
    }
  }

  function adjustSessionTimer(seconds: number) {
    const next = Math.max(0, sessionTimer.value + seconds)
    if (timerPhase.value === 'countdown') {
      if (next === 0) {
        timerPhase.value = 'live'
        sessionLive.value = true
        sessionTimer.value = programDurationSeconds.value
      }
      else {
        sessionTimer.value = next
        if (next > countdownTotalSeconds.value) countdownTotalSeconds.value = next
      }
      return
    }
    sessionTimer.value = next
    if (next > 0) {
      timerPhase.value = 'live'
      sessionLive.value = true
    }
    else {
      timerPhase.value = 'ended'
      sessionLive.value = false
    }
  }

  function setTimerPaused(paused: boolean) {
    timerPaused.value = paused
  }

  function restartSessionTimer(seconds: number) {
    const next = Math.max(0, Math.round(seconds))
    sessionTimer.value = next
    timerPaused.value = false
    if (next > 0) {
      timerPhase.value = 'live'
      sessionLive.value = true
    }
    else {
      timerPhase.value = 'ended'
      sessionLive.value = false
    }
  }

  function logout() {
    eventMode.value = null
    activityCode.value = null
    selectedRole.value = null
    userName.value = ''
    staffCode.value = ''
    sessionLive.value = false
    timerPhase.value = 'live'
    sessionTimer.value = 0
    programDurationSeconds.value = DEFAULT_PROGRAM_SECONDS
    registrationWindowSeconds.value = DEFAULT_REGISTRATION_SECONDS
    countdownTotalSeconds.value = 10
    timerPaused.value = false
    activeTab.value = null
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(SESSION_KEY)
  }

  watch(
    () => ({
      eventMode: eventMode.value,
      activityCode: activityCode.value,
      roleId: selectedRole.value?.id ?? null,
      userName: userName.value,
      staffCode: staffCode.value,
      sessionLive: sessionLive.value,
      timerPhase: timerPhase.value,
      sessionTimer: sessionTimer.value,
      programDurationSeconds: programDurationSeconds.value,
      registrationWindowSeconds: registrationWindowSeconds.value,
      countdownTotalSeconds: countdownTotalSeconds.value,
      timerPaused: timerPaused.value,
      activeTab: activeTab.value,
    }),
    (state) => {
      if (typeof sessionStorage === 'undefined') return
      if (!state.eventMode && !state.activityCode && !state.roleId) {
        sessionStorage.removeItem(SESSION_KEY)
        return
      }
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(state))
    },
  )

  return {
    eventMode,
    activityCode,
    selectedRole,
    userName,
    staffCode,
    sessionLive,
    timerPhase,
    sessionTimer,
    programDurationSeconds,
    registrationWindowSeconds,
    countdownTotalSeconds,
    timerPaused,
    activeTab,
    setEventMode,
    validateActivityCode,
    matchesStaffCode,
    setRoleAndUser,
    tickSessionTimer,
    configureSchedule,
    adjustSessionTimer,
    setTimerPaused,
    restartSessionTimer,
    logout,
  }
})
