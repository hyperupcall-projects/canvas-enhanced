const syncedSwitches = [
	'remind',
	'tab_icons',
	'remlogo',
	'full_width',
	'assignments_due',
	'gpa_calc',
	'grade_analytics',
	'dashboard_grades',
	'better_todo',
	'condensed_cards',
	'card_method_dashboard',
	'card_overdues',
	'card_future_dues',
	'card_overdue_always_red',
	'hide_completed_cards',
	'hide_new_canvas',
	'hide_sequence_footer',
	'quiz_safe_mode',
	'hide_personal_details',
]
const syncedSubOptions = [
	'grade_analytics_sticky',
	'hide_course_images',
	'todo_hide_feedback',
	'todo_hide_read',
	'todo_full_height',

	'todo_progress_rings',
	'todo_timeframe',

	'relative_dues',
	// "todo_overdues",
	'gpa_calc_prepend',

	'num_assignments',
	'assignment_date_format',
	'todo_hr24',
	'todo_separate_scrollbar',
	'todo_alternate_colors',
	'todo_show_scores',
	'grade_hover',
	'auto_detect_disabled',
	// "hide_completed",
	'num_todo_items',
	'hover_preview',
]
const cardStyleOptions = [
	'course_nickname_font_size',
	'course_id_font_size',
	'imageSize',
	'cardMargin',
	'cardWidth',
	'cardPadding',
]
const exportLayout = [
	'full_width',
	'center_cards',
	'condensed_cards',
	'remlogo',
	'hide_new_canvas',
	'tab_icons',
]
const exportTodo = [
	'better_todo',
	'todo_hide_feedback',
	'todo_hide_read',
	'todo_full_height',
	'todo_confetti',
	'todo_progress_rings',
	'todo_timeframe',
	'todo_hr24',
	'todo_separate_scrollbar',
	'todo_alternate_colors',
	'todo_show_scores',
	'hover_preview',
]
const exportGpa = [
	'gpa_calc',
	'gpa_calc_prepend',
	'gpa_threshold_mode',
	'gpa_course_bounds',
]

const defaultOptions = {
	sync: {
		new_install: true,
		assignments_due: true,
		hide_personal_details: false,
		hide_course_images: false,
		gpa_calc: false,
		grade_analytics: true,
		grade_analytics_sticky: true,
		dark_mode: true,
		gradent_cards: false,
		disable_color_overlay: false,

		num_assignments: 4,
		custom_domain: [''],
		custom_domain_denied: [],
		auto_detect_disabled: false,
		assignments_done: [],
		dashboard_grades: false,
		assignment_date_format: false,
		better_todo: true,
		todo_hr24: false,
		todo_separate_scrollbar: false,
		todo_alternate_colors: false,
		todo_show_scores: false,
		todo_hide_read: true,
		condensed_cards: false,
		course_nickname_font_size: 'large',
		course_id_font_size: 'small',
		center_cards: false,
		custom_cards: {},
		custom_cards_2: {},
		custom_cards_3: {},
		nav_tab_colors: {},
		custom_assignments: [],
		custom_assignments_overflow: ['custom_assignments'],
		grade_hover: false,
		// "hide_completed": false,
		num_todo_items: 10,
		hover_preview: true,
		full_width: null,
		remlogo: null,
		gpa_threshold_mode: 'all',
		gpa_course_bounds: {},
		gpa_calc_bounds: {
			'A+': { cutoff: 97, gpa: 4.0 },
			A: { cutoff: 93, gpa: 4 },
			'A-': { cutoff: 90, gpa: 3.7 },
			'B+': { cutoff: 87, gpa: 3.3 },
			B: { cutoff: 83, gpa: 3 },
			'B-': { cutoff: 80, gpa: 2.7 },
			'C+': { cutoff: 77, gpa: 2.3 },
			C: { cutoff: 73, gpa: 2 },
			'C-': { cutoff: 70, gpa: 1.7 },
			'D+': { cutoff: 67, gpa: 1.3 },
			D: { cutoff: 63, gpa: 1 },
			'D-': { cutoff: 60, gpa: 0.7 },
			F: { cutoff: 0, gpa: 0 },
		},
		// "todo_overdues": false,
		card_overdues: false,
		card_future_dues: true,
		card_overdue_always_red: true,
		hide_completed_cards: false,
		relative_dues: false,
		hide_new_canvas: true,
		hide_sequence_footer: false,
		quiz_safe_mode: false,
		assignment_states: {},
		tab_icons: false,
		todo_hide_feedback: false,
		todo_full_height: false,
		todo_progress_rings: true,
		todo_timeframe: 'all',
		todo_more_expanded: false,
		todo_confetti: true,
		device_dark: true,
		// "show_updates": false,
		card_method_date: false,
		card_method_dashboard: true,
		card_limit: 25,
		imageSize: 100,
		cardMargin: 36,
		cardWidth: 262,
		cardPadding: 0,
	},
}

sendFromPopup('getCards')

// refresh the cards if new ones were just recieved
chrome.storage.onChanged.addListener((changes) => {
	if (changes['custom_cards']) {
		if (
			Object.keys(changes['custom_cards'].oldValue || {}).length !==
			Object.keys(changes['custom_cards'].newValue || {}).length
		) {
			displayAdvancedCards()
		}
	}
})

function displayErrors() {
	chrome.storage.local.get('errors', (storage) => {
		const errors = Array.isArray(storage.errors) ? storage.errors : []
		errors.forEach((e) => {
			document.querySelector('#error_log_output').value += e + '\n\n'
		})
	})
}

document.addEventListener('DOMContentLoaded', setup)

function setupAssignmentsInput(initial) {
	const el = document.querySelector('#numAssignments')
	const toCount = (raw) => {
		const n = parseInt(raw, 10)
		if (!Number.isFinite(n)) return defaultOptions.sync.num_assignments
		return Math.min(10, Math.max(0, n))
	}
	const persist = (raw) => {
		const next = toCount(raw)
		el.value = next
		chrome.storage.sync.set({ num_assignments: next })
	}
	el.value = toCount(initial)
	el.addEventListener('input', function () {
		if (this.value === '') return
		const n = parseInt(this.value, 10)
		if (!Number.isFinite(n) || n < 0 || n > 10) return
		chrome.storage.sync.set({ num_assignments: n })
	})
	el.addEventListener('change', function () {
		persist(this.value)
	})
}

function setupTodoItemsInput(initial) {
	const el = document.querySelector('#numTodoItems')
	const toCount = (raw) => {
		const n = parseInt(raw, 10)
		if (!Number.isFinite(n)) return defaultOptions.sync.num_todo_items
		return Math.min(12, Math.max(1, n))
	}
	const persist = (raw) => {
		const next = toCount(raw)
		el.value = next
		chrome.storage.sync.set({ num_todo_items: next })
	}
	el.value = toCount(initial)
	el.addEventListener('input', function () {
		if (this.value === '') return
		const n = parseInt(this.value, 10)
		if (!Number.isFinite(n) || n < 1 || n > 12) return
		chrome.storage.sync.set({ num_todo_items: n })
	})
	el.addEventListener('change', function () {
		persist(this.value)
	})
}

// Convert legacy string modes to the enabled/disabled setting.
function normalizeTodoProgressSetting(value) {
	return value !== false && value !== 'none'
}

function setupProgressDisplayToggle(initial) {
	const el = document.querySelector('#todo_progress_rings')
	if (!el) return
	el.checked = normalizeTodoProgressSetting(initial)
	el.addEventListener('change', function () {
		chrome.storage.sync.set({ todo_progress_rings: this.checked })
	})
}

function setupCourseFontSizeSelects() {
	const keys = ['course_nickname_font_size', 'course_id_font_size']
	const allowed = ['small', 'medium', 'large', 'extra_large']
	chrome.storage.sync.get([...keys, 'emphasize_course_name'], (sync) => {
		keys.forEach((key) => {
			const select = document.getElementById(key)
			const fallback =
				sync.emphasize_course_name === true
					? key === 'course_nickname_font_size'
						? 'medium'
						: 'small'
					: defaultOptions.sync[key]
			select.value = allowed.includes(sync[key]) ? sync[key] : fallback
			select.addEventListener('change', () => {
				chrome.storage.sync.set({ [key]: select.value })
			})
		})
	})
}

// Collapsible "More options" section for the Better Todo List sub-options.
// Persists whether it's expanded so the settings page reopens in the same state.
function setupTodoMoreOptions(initial) {
	const wrap = document.getElementById('todo-more-options')
	const toggle = document.getElementById('todo-more-toggle')
	if (!wrap || !toggle) return
	const setExpanded = (expanded) => {
		wrap.classList.toggle('expanded', expanded === true)
		toggle.setAttribute('aria-expanded', expanded === true ? 'true' : 'false')
	}
	setExpanded(initial === true)
	const flip = () => {
		const expanded = !wrap.classList.contains('expanded')
		setExpanded(expanded)
		chrome.storage.sync.set({ todo_more_expanded: expanded })
	}
	toggle.addEventListener('click', flip)
	toggle.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault()
			flip()
		}
	})
}

// Timeframe dropdown for the upcoming Tasks tab. Persisted so the Better Todo
// List remembers the selected range across sessions.
function setupTimeframeSelect(initial) {
	const el = document.querySelector('#todo_timeframe')
	if (!el) return
	const allowed = ['all', '1week', '2week', 'month', '2month']
	let value = allowed.includes(initial) ? initial : 'all'
	el.value = value
	el.addEventListener('change', function () {
		chrome.storage.sync.set({ todo_timeframe: this.value })
	})
}

// One color picker per course navigation tab, stored together as
// `nav_tab_colors` ({ tab: colorName }); tabs set to None are left out.
function setupNavColorSelects() {
	const container = document.getElementById('nav-colors')
	const selects = new Map()

	NAV_TABS.forEach(({ tab, label }) => {
		const row = document.createElement('div')
		row.className = 'nav-color-row'
		const text = document.createElement('label')
		text.className = 'sub-text'
		text.htmlFor = `nav_color_${tab}`
		text.textContent = label
		const select = document.createElement('select')
		select.id = `nav_color_${tab}`
		Object.keys(NAV_COLORS).forEach((name) => {
			const option = new Option(name, name)
			// Preview each color inside the dropdown list itself.
			if (NAV_COLORS[name]) {
				option.style.backgroundColor = NAV_COLORS[name]
				option.style.color = '#212529'
			}
			select.add(option)
		})
		const paint = () => {
			select.style.backgroundColor = NAV_COLORS[select.value] || ''
			select.style.color = NAV_COLORS[select.value] ? '#212529' : ''
		}
		select.addEventListener('change', () => {
			paint()
			chrome.storage.sync.get('nav_tab_colors', (sync) => {
				const colors = { ...sync.nav_tab_colors }
				if (select.value === 'None') delete colors[tab]
				else colors[tab] = select.value
				chrome.storage.sync.set({ nav_tab_colors: colors })
			})
		})
		row.append(text, select)
		container.append(row)
		selects.set(tab, { select, paint })
	})

	function render(colors) {
		selects.forEach(({ select, paint }, tab) => {
			select.value = Object.hasOwn(NAV_COLORS, colors?.[tab]) ? colors[tab] : 'None'
			paint()
		})
	}
	chrome.storage.sync.get('nav_tab_colors', (sync) => render(sync.nav_tab_colors))

	document.getElementById('reset-nav-colors').addEventListener('click', () => {
		render({})
		chrome.storage.sync.set({ nav_tab_colors: {} })
	})
}

function setupTimeFormatSelect() {
	const select = document.getElementById('time_format')
	// Preserve saved choices and compatibility with existing settings exports.
	const render = (hr24) => {
		select.value = hr24 === true ? '24' : '12'
	}
	chrome.storage.sync.get('todo_hr24', (sync) => render(sync.todo_hr24))
	select.addEventListener('change', () => {
		chrome.storage.sync.set({ todo_hr24: select.value === '24' })
	})
	chrome.storage.onChanged.addListener((changes, area) => {
		if (area === 'sync' && changes.todo_hr24) render(changes.todo_hr24.newValue)
	})
}

function setupCardDateFormatSelect() {
	const select = document.getElementById('card_date_format')
	// Retain the existing keys so saved preferences and older exports still work.
	chrome.storage.sync.get(['assignment_date_format', 'relative_dues'], (sync) => {
		select.value =
			sync.relative_dues === true
				? 'relative'
				: sync.assignment_date_format === true
					? 'dd/mm'
					: 'mm/dd'
	})
	select.addEventListener('change', () => {
		chrome.storage.sync.set({
			assignment_date_format: select.value === 'dd/mm',
			relative_dues: select.value === 'relative',
		})
	})
}

function setupAppearanceMode() {
	const select = document.getElementById('appearance-mode')
	const media = window.matchMedia('(prefers-color-scheme: dark)')
	function refresh() {
		chrome.storage.sync.get(['dark_mode', 'device_dark'], (sync) => {
			select.value =
				sync.device_dark === true ||
				(sync.device_dark === undefined && sync.dark_mode === undefined)
					? 'system'
					: sync.dark_mode === false
						? 'light'
						: 'dark'
			toggleAlternateColorsVisibility(
				select.value === 'system' ? media.matches : select.value === 'dark',
			)
		})
	}
	select.addEventListener('change', () => {
		chrome.storage.sync.set({
			dark_mode: select.value === 'dark',
			device_dark: select.value === 'system',
		})
	})
	chrome.storage.onChanged.addListener((changes, area) => {
		if (area === 'sync' && (changes.dark_mode || changes.device_dark)) refresh()
	})
	media.addEventListener('change', refresh)
	refresh()
}

// Custom card style inputs (margin, width) fire `chrome.storage.sync.set` on every keystroke/arrow press.
// chrome.storage.sync caps writes at MAX_WRITE_OPERATIONS_PER_MINUTE (120/min),
// so rapidly adjusting these number inputs used to hit the quota and surface
// a "quota exceeded" error. Coalesce rapid edits into a single write with a
// short (200ms) debounce — barely noticeable to the user, but stays well
// under the write quota even when dragging arrows or typing fast.
const cardStyleSetTimers = {}
function debouncedCardStyleSet(key, value, delay = 200) {
	if (cardStyleSetTimers[key]) clearTimeout(cardStyleSetTimers[key])
	cardStyleSetTimers[key] = setTimeout(() => {
		chrome.storage.sync.set({ [key]: value })
	}, delay)
}

function setupCardStyleReset() {
	const button = document.getElementById('reset-card-styles')
	button.addEventListener('click', async () => {
		const keys = ['cardMargin', 'cardWidth']
		const defaults = Object.fromEntries(
			keys.map((key) => [key, defaultOptions.sync[key]]),
		)
		button.disabled = true
		keys.forEach((key) => {
			clearTimeout(cardStyleSetTimers[key])
			delete cardStyleSetTimers[key]
		})
		try {
			await chrome.storage.sync.set(defaults)
			refreshCardStyleControls(defaults)
		} catch (error) {
			displayAlert(true, 'Unable to reset card styles. Please try again.')
		} finally {
			button.disabled = false
		}
	})
}

function setupCardMarginInput(initial) {
	let el = document.querySelector('#cardMargin')
	el.value = initial
	el.addEventListener('input', (e) => {
		debouncedCardStyleSet('cardMargin', e.target.value)
	})
}

function setupCardWidthInput(initial) {
	let el = document.querySelector('#cardWidth')
	el.value = initial
	el.addEventListener('input', (e) => {
		debouncedCardStyleSet('cardWidth', e.target.value)
	})
}

// "Alternate colors" (Better Todo List sub-option) only makes sense in light
// mode, so hide its checkbox whenever dark mode is on.
function toggleAlternateColorsVisibility(darkModeOn) {
	const wrap = document.getElementById('todo_alternate_colors_wrap')
	if (wrap) wrap.style.display = darkModeOn ? 'none' : ''
}

// Keep dependent sections visible and dim the whole area when their toggle is off.
function setSubOptionsDisabled(subOptions, disabled) {
	subOptions.classList.toggle('section-disabled', disabled)
	subOptions.inert = disabled
	subOptions.setAttribute('aria-disabled', String(disabled))
	subOptions.querySelectorAll('input, select, textarea, button').forEach((el) => {
		el.disabled = disabled
	})
}

function updateSubOptionsState(option, isOn) {
	const dependentOptions = [
		'gpa_calc',
		'grade_analytics',
		'assignments_due',
		'dashboard_grades',
		'better_todo',
		'hide_personal_details',
	]
	if (!dependentOptions.includes(option)) return
	const optionEl = document.getElementById(option)
	if (!optionEl) return
	const subOptions = optionEl.parentElement.querySelector(':scope > .sub-options')
	if (!subOptions) return
	setSubOptionsDisabled(subOptions, !isOn)
}

function setupInfoBubblePositioning() {
	const bubbles = Array.from(document.querySelectorAll('.cr-info-bubble'))
	const edgePadding = 12
	const gap = 8

	function positionBubble(bubble) {
		const tooltip = bubble.querySelector('.cr-info-bubble-text')
		if (!tooltip) return

		const bubbleRect = bubble.getBoundingClientRect()
		const tooltipRect = tooltip.getBoundingClientRect()
		const viewportWidth = document.documentElement.clientWidth || window.innerWidth
		const viewportHeight = document.documentElement.clientHeight || window.innerHeight
		const maxLeft = Math.max(edgePadding, viewportWidth - tooltipRect.width - edgePadding)
		const left = Math.min(
			maxLeft,
			Math.max(
				edgePadding,
				bubbleRect.left + (bubbleRect.width - tooltipRect.width) / 2,
			),
		)
		const spaceAbove = bubbleRect.top - edgePadding - gap
		const spaceBelow = viewportHeight - bubbleRect.bottom - edgePadding - gap
		let top

		if (spaceAbove >= tooltipRect.height) {
			top = bubbleRect.top - tooltipRect.height - gap
		} else if (spaceBelow >= tooltipRect.height) {
			top = bubbleRect.bottom + gap
		} else if (spaceAbove >= spaceBelow) {
			top = bubbleRect.top - tooltipRect.height - gap
		} else {
			top = bubbleRect.bottom + gap
		}

		const maxTop = Math.max(edgePadding, viewportHeight - tooltipRect.height - edgePadding)
		top = Math.min(maxTop, Math.max(edgePadding, top))
		tooltip.style.left = `${Math.round(left)}px`
		tooltip.style.top = `${Math.round(top)}px`
	}

	bubbles.forEach((bubble) => {
		bubble.addEventListener('mouseenter', () => positionBubble(bubble))
		bubble.addEventListener('focus', () => positionBubble(bubble))
	})

	const repositionOpenBubbles = () => {
		bubbles.forEach((bubble) => {
			if (bubble.matches(':hover, :focus')) positionBubble(bubble)
		})
	}
	window.addEventListener('resize', repositionOpenBubbles)
	window.addEventListener('scroll', repositionOpenBubbles, true)
}

function setup() {
	setupInfoBubblePositioning()
	const menu = {
		switches: syncedSwitches,
		checkboxes: [
			// /*'card_method_date',*/ "show_updates",
			'todo_hide_feedback',
			'todo_hide_read',

			'todo_full_height',

			// "todo_overdues",

			'todo_separate_scrollbar',
			'todo_alternate_colors',
			'todo_show_scores',
			'grade_hover',
			'grade_analytics_sticky',
			'auto_detect_disabled',
			'hide_course_images',
			// "hide_completed",
			'hover_preview',
		],
		tabs: {
			'home-settings': { setup: null, tab: '.home-settings' },
			'advanced-settings': {
				setup: displayAdvancedCards,
				tab: '.advanced',
			},
			'course-menu-btn': { setup: null, tab: '.course-menu-settings' },
			'gpa-bounds-btn': {
				setup: displayGPABounds,
				tab: '.gpa-bounds-container',
			},
			'grade-analytics-btn': {
				setup: null,
				tab: '.grade-analytics-settings',
			},
			'todo-settings-btn': {
				setup: null,
				tab: '.todo-settings-container',
			},
			'themes-btn': {
				setup: () => {
					displayThemeList()
					checkHighContrastWarning()
				},
				tab: '.themes',
			},
			'debug-btn': {
				setup: displayErrors,
				tab: '.debug-container',
			},
			'updates-btn': { setup: null, tab: '.updates-container' },
		},
		special: [
			{
				identifier: 'num_assignments',
				setup: (initial) => setupAssignmentsInput(initial),
			},
			{
				identifier: 'num_todo_items',
				setup: (initial) => setupTodoItemsInput(initial),
			},

			{
				identifier: 'cardMargin',
				setup: (initial) => setupCardMarginInput(initial),
			},
			{
				identifier: 'cardWidth',
				setup: (initial) => setupCardWidthInput(initial),
			},

			{
				identifier: 'todo_progress_rings',
				setup: (initial) => setupProgressDisplayToggle(initial),
			},
			{
				identifier: 'todo_timeframe',
				setup: (initial) => setupTimeframeSelect(initial),
			},
			{
				identifier: 'todo_more_expanded',
				setup: (initial) => setupTodoMoreOptions(initial),
			},
		],
	}

	chrome.storage.sync.get(menu.switches, (sync) => {
		menu.switches.forEach((option) => {
			let optionSwitch = document.getElementById(option)
			const enabled = (sync[option] ?? defaultOptions.sync[option]) === true
			const status = enabled ? '#on' : '#off'
			optionSwitch.querySelector(status).checked = true
			optionSwitch.querySelector(status).classList.add('checked')

			optionSwitch.querySelector('.slider').addEventListener('mouseup', () => {
				let status = !optionSwitch.querySelector('#on').checked
				optionSwitch.querySelector('#on').checked = status
				optionSwitch.querySelector('#on').classList.toggle('checked')
				optionSwitch.querySelector('#off').classList.toggle('checked')
				if (option === 'card_method_dashboard') {
					chrome.storage.sync.set({
						custom_cards: {},
						custom_cards_2: {},
						custom_cards_3: {},
						card_method_dashboard: status,
					})
				} else {
					chrome.storage.sync.set({ [option]: status })
				}
				if (option === 'hide_personal_details' && status === false) {
					// "Temporarily remove all course images" is a sub-option of
					// the privacy mode: switching the mode off restores the
					// images too (the content script listens for this key and
					// removes its hiding stylesheet).
					const imgCheckbox = document.getElementById('hide_course_images')
					if (imgCheckbox) imgCheckbox.checked = false
					chrome.storage.sync.set({ hide_course_images: false })
				}
				updateSubOptionsState(option, status)
			})
			updateSubOptionsState(option, enabled)
		})
	})

	chrome.storage.sync.get(menu.checkboxes, (sync) => {
		menu.checkboxes.forEach((option) => {
			const checkbox = document.querySelector('#' + option)
			if (!checkbox) {
				console.log(option)
				return
			}
			checkbox.addEventListener('change', function (e) {
				let status = this.checked
				chrome.storage.sync.set(JSON.parse(`{"${option}": ${status}}`))
			})
			const value =
				sync[option] !== undefined ? sync[option] : defaultOptions.sync[option]
			document.querySelector('#' + option).checked = value
		})
	})

	const specialOptions = menu.special.map((obj) => obj.identifier)
	chrome.storage.sync.get(specialOptions, (sync) => {
		console.log(sync)
		menu.special.forEach((option) => {
			if (option.setup !== null) {
				const value =
					sync[option.identifier] !== undefined
						? sync[option.identifier]
						: defaultOptions.sync[option.identifier]
				option.setup(value)
			}
		})
	})

	setupTimeFormatSelect()
	setupCardDateFormatSelect()
	setupNavColorSelects()
	setupCourseFontSizeSelects()
	setupAppearanceMode()

	// All panels are shown in one scrollable column, ordered like the nav buttons.
	const tabButtons = Array.from(
		document.querySelectorAll('.more-options-container [role="tab"]'),
	)
	const content = document.getElementById('settings-content')
	const panelOf = (button) => document.getElementById(button.getAttribute('aria-controls'))
	tabButtons.forEach((button) => {
		const panel = panelOf(button)
		panel.hidden = false
		content.appendChild(panel)
		const setup = menu.tabs[button.id].setup
		if (setup) setup()
	})

	function markSelected(button) {
		tabButtons.forEach((tabButton) => {
			const selected = tabButton === button
			tabButton.setAttribute('aria-selected', String(selected))
			tabButton.tabIndex = selected ? 0 : -1
		})
	}
	function selectSettingsTab(button) {
		markSelected(button)
		const start = content.scrollTop
		const delta = panelOf(button).offsetTop - start
		const duration = 120
		const startTime = performance.now()
		const step = (now) => {
			const t = Math.min((now - startTime) / duration, 1)
			content.scrollTop = start + delta * (1 - (1 - t) * (1 - t))
			if (t < 1) requestAnimationFrame(step)
		}
		requestAnimationFrame(step)
	}
	function updateActiveFromScroll() {
		const base = content.getBoundingClientRect().top
		let active = tabButtons[0]
		tabButtons.forEach((button) => {
			if (panelOf(button).getBoundingClientRect().top - base <= 40) active = button
		})
		if (content.scrollTop + content.clientHeight >= content.scrollHeight - 2) {
			active = tabButtons[tabButtons.length - 1]
		}
		markSelected(active)
	}
	content.addEventListener('scroll', updateActiveFromScroll, { passive: true })
	tabButtons.forEach((button, index) => {
		button.addEventListener('click', () => selectSettingsTab(button))
		button.addEventListener('keydown', (event) => {
			let nextIndex
			if (event.key === 'ArrowDown') nextIndex = (index + 1) % tabButtons.length
			else if (event.key === 'ArrowUp')
				nextIndex = (index - 1 + tabButtons.length) % tabButtons.length
			else if (event.key === 'Home') nextIndex = 0
			else if (event.key === 'End') nextIndex = tabButtons.length - 1
			else return
			event.preventDefault()
			tabButtons[nextIndex].focus()
			selectSettingsTab(tabButtons[nextIndex])
		})
	})

	// give everything the appropirate i18n text
	document.querySelectorAll('[data-i18n]').forEach((text) => {
		const msg = chrome.i18n.getMessage(text.dataset.i18n)
		// keep the in-HTML fallback text when a key is missing instead of blanking it
		if (msg) text.innerText = msg
	})
	document.querySelectorAll('[data-i18n-title]').forEach((el) => {
		const msg = chrome.i18n.getMessage(el.dataset.i18nTitle)
		if (msg) el.title = msg
	})

	// activate storage dump button
	document.querySelector('#rk_btn').addEventListener('click', () => {
		chrome.storage.local.get(null, (local) => {
			chrome.storage.sync.get(null, (sync) => {
				document.querySelector('#rk_output').value =
					JSON.stringify(local) + JSON.stringify(sync)
			})
		})
	})

	// activate storage reset button
	document.querySelector('#storage-reset-btn').addEventListener('click', () => {
		chrome.storage.sync.set(defaultOptions['sync'])
		updateStorageUsage()
	})

	// activate planner cache clear button (Debug tab). Clears the
	// cached planner items locally, then tells any open Canvas tabs to
	// re-fetch fresh data so the clear takes effect without a refresh.
	// Keep the key in sync with PLANNER_CACHE_KEY in content.js.
	document
		.querySelector('#planner-cache-clear-btn')
		.addEventListener('click', async () => {
			displayAlert(false, 'Planner cache cleared.')
			try {
				await chrome.storage.local.remove('planner_cache_v1')
			} catch (e) {
				/* nothing stored yet */
			}
			await sendFromPopup('clearPlannerCache')
			updateStorageUsage()
		})

	// ---- Storage usage display (Debug tab) ----
	// Shows how much space the extension's settings, planner cache, and
	// other local data take, plus the storage quota available to it.
	function formatStorageBytes(bytes) {
		if (bytes == null) return 'unknown'
		if (bytes < 1024) return bytes + ' B'
		if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
		return (bytes / 1048576).toFixed(2) + ' MB'
	}

	// getBytesInUse is exact but not implemented everywhere (older Firefox),
	// so fall back to measuring the serialized data as a Blob.
	async function storageBytesInUse(area, keys) {
		try {
			const bytes = await area.getBytesInUse(keys ?? null)
			if (typeof bytes === 'number') return bytes
		} catch (e) {
			/* not supported */
		}
		try {
			const data = await area.get(keys ?? null)
			return new Blob([JSON.stringify(data)]).size
		} catch (e) {
			return null
		}
	}

	async function updateStorageUsage() {
		const set = (id, text) => {
			const el = document.querySelector(id)
			if (el) el.textContent = text
		}

		// Sync settings vs the 100 KB chrome.storage.sync quota.
		const syncBytes = await storageBytesInUse(chrome.storage.sync)
		set(
			'#storage-usage-sync',
			syncBytes == null ? 'unknown' : formatStorageBytes(syncBytes) + ' of 100 KB quota',
		)

		// Planner cache: size plus item count, so users can see what the
		// to-do cache actually costs (and that clearing it worked).
		const cacheBytes = await storageBytesInUse(chrome.storage.local, 'planner_cache_v1')
		let cacheText = 'empty'
		if (cacheBytes) {
			try {
				const result = await chrome.storage.local.get('planner_cache_v1')
				const count = result?.['planner_cache_v1']?.items?.length
				cacheText =
					formatStorageBytes(cacheBytes) +
					(typeof count === 'number' ? ` (${count} items)` : '')
			} catch (e) {
				cacheText = formatStorageBytes(cacheBytes)
			}
		}
		set('#storage-usage-cache', cacheText)

		// Everything else in local storage (settings the extension keeps
		// locally, state like the analytics toggle, etc.).
		const localBytes = await storageBytesInUse(chrome.storage.local)
		if (localBytes == null) {
			set('#storage-usage-local', 'unknown')
		} else {
			const other = cacheBytes != null ? Math.max(localBytes - cacheBytes, 0) : null
			set(
				'#storage-usage-local',
				other == null ? formatStorageBytes(localBytes) : formatStorageBytes(other),
			)
		}

		// Quota available to the extension. With the unlimitedStorage
		// permission this is a large slice of free disk space, so it reads
		// big — that is expected.
		try {
			const est = await navigator.storage.estimate()
			if (est && est.quota) {
				set('#storage-usage-quota', formatStorageBytes(est.quota) + ' available')
			}
		} catch (e) {
			/* estimate unsupported */
		}
	}
	updateStorageUsage()

	setupSettingsExport()
	setupCardStyleReset()

	document.querySelector('#alert').addEventListener('click', clearAlert)

	document.getElementById('gpa-plus-minus').addEventListener('click', () => {
		applyGPAPreset({
			'A+': { cutoff: 97, gpa: 4.0 },
			A: { cutoff: 93, gpa: 4.0 },
			'A-': { cutoff: 90, gpa: 3.7 },
			'B+': { cutoff: 87, gpa: 3.3 },
			B: { cutoff: 83, gpa: 3.0 },
			'B-': { cutoff: 80, gpa: 2.7 },
			'C+': { cutoff: 77, gpa: 2.3 },
			C: { cutoff: 73, gpa: 2.0 },
			'C-': { cutoff: 70, gpa: 1.7 },
			'D+': { cutoff: 67, gpa: 1.3 },
			D: { cutoff: 63, gpa: 1.0 },
			'D-': { cutoff: 60, gpa: 0.7 },
			F: { cutoff: 0, gpa: 0 },
		})
	})
	document.getElementById('gpa-by-letter').addEventListener('click', () => {
		applyGPAPreset({
			'A+': { cutoff: 97, gpa: 4.0 },
			A: { cutoff: 93, gpa: 4.0 },
			'A-': { cutoff: 90, gpa: 4.0 },
			'B+': { cutoff: 87, gpa: 3.0 },
			B: { cutoff: 83, gpa: 3.0 },
			'B-': { cutoff: 80, gpa: 3.0 },
			'C+': { cutoff: 77, gpa: 2.0 },
			C: { cutoff: 73, gpa: 2.0 },
			'C-': { cutoff: 70, gpa: 2.0 },
			'D+': { cutoff: 67, gpa: 1.0 },
			D: { cutoff: 63, gpa: 1.0 },
			'D-': { cutoff: 60, gpa: 1.0 },
			F: { cutoff: 0, gpa: 0 },
		})
	})

	// The card-style number inputs (cardMargin, cardWidth) are wired via setup*Input
	// handlers in menu.special above, which debounce the storage writes. The
	// duplicate listeners that used to live here referenced nonexistent
	// #*Value spans (threw on every input) and double-wrote to storage, which
	// is what blew the sync write quota when adjusting card styles quickly.
}

function applyGPAPreset(bounds) {
	// Presets change the global letter-to-points scale, preserving all cutoffs.
	chrome.storage.sync.get(['gpa_calc_bounds'], (storage) => {
		const current = storage.gpa_calc_bounds || defaultOptions.sync.gpa_calc_bounds
		const updated = Object.fromEntries(
			Object.entries(current).map(([letter, values]) => [
				letter,
				{ ...values, gpa: bounds[letter].gpa },
			]),
		)
		chrome.storage.sync.set({ gpa_calc_bounds: updated }, () => {
			displayGPABounds(document.getElementById('gpa-threshold-course').value)
		})
	})
}

const settingsExportKeys = [
	...new Set([
		...syncedSwitches,
		...syncedSubOptions,
		...exportLayout,
		...exportTodo,
		...exportGpa,
		'gpa_calc_bounds',
		'card_method_dashboard',
		'card_method_date',
		'card_limit',
	]),
]

function setupSettingsExport() {
	const output = document.getElementById('settings-export-output')
	const copy = document.getElementById('settings-export-copy')
	copy.addEventListener('click', async () => {
		if (!output.value) {
			displayAlert(true, 'Generate an export first.')
			return
		}
		try {
			await navigator.clipboard.writeText(output.value)
		} catch {
			output.select()
			if (!document.execCommand('copy')) {
				displayAlert(true, 'Unable to copy. Select and copy the JSON manually.')
				return
			}
		}
		copy.textContent = 'Copied!'
		setTimeout(() => {
			copy.textContent = 'Copy settings'
		}, 1200)
	})
	document.getElementById('settings-export').addEventListener('click', async () => {
		const storage = await chrome.storage.sync.get(settingsExportKeys)
		if (storage.todo_progress_rings !== undefined) {
			storage.todo_progress_rings = normalizeTodoProgressSetting(
				storage.todo_progress_rings,
			)
		}
		output.value = JSON.stringify(storage)
	})
}

function refreshCardStyleControls(values) {
	cardStyleOptions.forEach((key) => {
		const input = document.getElementById(key)
		if (input && Object.hasOwn(values, key)) input.value = values[key]
	})
}

let highContrastWarningRequest = 0
async function checkHighContrastWarning() {
	const warning = document.getElementById('theme-high-contrast-warning')
	const request = ++highContrastWarningRequest
	warning.hidden = true
	try {
		const tabs = await chrome.tabs.query({ currentWindow: true })
		tabs.sort((a, b) => Number(b.active) - Number(a.active))
		for (const tab of tabs) {
			if (request !== highContrastWarningRequest) return
			try {
				const result = await chrome.tabs.sendMessage(tab.id, {
					message: 'canvasrefined:check-high-contrast',
				})
				if (result?.canvasRefined !== true) continue
				if (request === highContrastWarningRequest)
					warning.hidden = result.highContrast !== true
				return // Use the active Canvas page, not another school's setting.
			} catch (_) {
				/* This tab is not running the Canvas content script. */
			}
		}
	} catch (_) {
		/* Leave the warning hidden when no Canvas page is available. */
	}
}

function displayThemeList() {
	const container = document.getElementById('premade-themes')
	container.textContent = ''
	const listedThemes = [...themes].sort((a, b) =>
		a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }),
	)
	const presets = [null, ...listedThemes]
	presets.forEach((theme) => {
		const button = makeElement('button', container, {
			className: 'theme-button customization-button',
		})
		// The scrim keeps the white title at 5:1 or more even over a white photo.
		if (theme?.preview)
			button.style.backgroundImage =
				'linear-gradient(#00000094, #00000094), url(' + theme.preview + ')'
		makeElement('p', button, {
			className: 'theme-button-title',
			textContent: theme?.title ?? 'No Theme',
		})
		button.addEventListener('click', async () => {
			button.disabled = true
			try {
				await applyBuiltInTheme(theme)
			} catch (error) {
				displayAlert(true, error.message || 'Unable to load this theme.')
			} finally {
				button.disabled = false
			}
		})
	})
}

let cardWrite = Promise.resolve()

function applyBuiltInTheme(theme) {
	cardWrite = cardWrite
		.catch(() => {})
		.then(async () => {
			const { custom_cards } = await chrome.storage.sync.get('custom_cards')
			const images = theme?.photos.map((id) => themePhotoURL(id)) ?? []
			const values = {
				dark_preset: theme?.modePalettes[1] ?? {},
				disable_color_overlay: Boolean(theme),
				gradient_cards: false,
				custom_cards: Object.fromEntries(
					Object.entries(custom_cards || {}).map(([id, card], index) => [
						id,
						{ ...card, img: images.length ? images[index % images.length] : '' },
					]),
				),
			}
			if (!theme) {
				// Cancel queued card size edits before restoring the defaults.
				Object.values(cardStyleSetTimers).forEach(clearTimeout)
				cardStyleOptions.forEach((key) => {
					values[key] = defaultOptions.sync[key]
				})
			}
			await chrome.storage.sync.set(values)
			refreshCardStyleControls(values)
			await sendFromPopup('setcolors', theme?.card_colors ?? [])
		})
	return cardWrite
}

function updateCards(key, value) {
	cardWrite = cardWrite
		.catch(() => {})
		.then(
			() =>
				new Promise((resolve) => {
					chrome.storage.sync.get(['custom_cards'], (result) => {
						const cards = result.custom_cards || {}
						chrome.storage.sync.set(
							{
								custom_cards: { ...cards, [key]: { ...cards[key], ...value } },
							},
							() => {
								if (chrome.runtime?.lastError) {
									displayAlert(
										true,
										'The card settings exceed the storage limit and could not be saved.',
									)
								}
								resolve()
							},
						)
					})
				}),
		)
}

function courseDisplayName(courseId, course) {
	return course.fullName || course.default || `Course ${courseId}`
}

function displayGPABounds(selectedCourse) {
	chrome.storage.sync.get(
		['gpa_calc_bounds', 'gpa_threshold_mode', 'gpa_course_bounds', 'custom_cards'],
		(storage) => {
			const order = [
				'A+',
				'A',
				'A-',
				'B+',
				'B',
				'B-',
				'C+',
				'C',
				'C-',
				'D+',
				'D',
				'D-',
				'F',
			]
			const bounds = storage.gpa_calc_bounds || defaultOptions.sync.gpa_calc_bounds
			const mode = document.getElementById('gpa-threshold-mode')
			const picker = document.getElementById('gpa-threshold-course')
			const perCourse = storage.gpa_threshold_mode === 'course'
			mode.value = perCourse ? 'course' : 'all'
			document.getElementById('gpa-course-picker').hidden = !perCourse
			document.getElementById('gpa-course-help').hidden = !perCourse
			picker.textContent = ''
			Object.entries(storage.custom_cards || {}).forEach(([id, course]) => {
				makeElement('option', picker, {
					value: id,
					textContent: course.fullName || course.default || `Class ${id}`,
				})
			})
			if (
				selectedCourse &&
				Array.from(picker.options).some((option) => option.value === selectedCourse)
			)
				picker.value = selectedCourse
			const courseId = picker.value
			document.getElementById('gpa-no-courses').hidden = !!courseId
			picker.hidden = !courseId
			mode.onchange = () =>
				chrome.storage.sync.set({ gpa_threshold_mode: mode.value }, () =>
					displayGPABounds(courseId),
				)
			picker.onchange = () => displayGPABounds(picker.value)

			function renderRows(container, field) {
				container.textContent = ''
				order.forEach((letter) => {
					const row = makeElement('label', container, { className: 'gpa-setting-row' })
					makeElement('span', row, { textContent: letter })
					const savedCutoff = perCourse
						? storage.gpa_course_bounds?.[courseId]?.[letter]
						: undefined
					const value =
						field === 'cutoff'
							? (savedCutoff ?? bounds[letter].cutoff)
							: bounds[letter].gpa
					const input = makeElement('input', row, {
						className: 'gpa-bounds-input',
						type: 'number',
						min: '0',
						step: 'any',
						value,
						disabled: field === 'cutoff' && perCourse && !courseId,
					})
					if (field === 'cutoff') input.max = '101'
					input.setAttribute(
						'aria-label',
						`${letter} ${field === 'cutoff' ? 'minimum percentage' : 'GPA points'}`,
					)
					makeElement('span', row, { textContent: field === 'cutoff' ? '%' : 'points' })
					input.addEventListener('change', () => {
						if (!input.checkValidity() || !Number.isFinite(input.valueAsNumber)) {
							input.value = value
							return
						}
						const number = input.valueAsNumber
						chrome.storage.sync.get(
							['gpa_calc_bounds', 'gpa_course_bounds'],
							(existing) => {
								const current =
									existing.gpa_calc_bounds || defaultOptions.sync.gpa_calc_bounds
								let update
								if (field === 'cutoff' && perCourse) {
									const courses = existing.gpa_course_bounds || {}
									const cutoffs =
										courses[courseId] ||
										Object.fromEntries(order.map((key) => [key, current[key].cutoff]))
									update = {
										gpa_course_bounds: {
											...courses,
											[courseId]: { ...cutoffs, [letter]: number },
										},
									}
								} else {
									update = {
										gpa_calc_bounds: {
											...current,
											[letter]: { ...current[letter], [field]: number },
										},
									}
								}
								chrome.storage.sync.set(update, () => {
									if (chrome.runtime.lastError)
										displayAlert(
											true,
											'GPA settings could not be saved: ' +
												chrome.runtime.lastError.message,
										)
								})
							},
						)
					})
				})
			}
			renderRows(document.querySelector('.gpa-bounds'), 'cutoff')
			renderRows(document.querySelector('.gpa-points'), 'gpa')
		},
	)
}

let removeAlert = null

function clearAlert() {
	clearTimeout(removeAlert)
	document.querySelector('#alert').style.bottom = '-400px'
}

function displayAlert(bad, msg) {
	clearTimeout(removeAlert)
	const alert = document.querySelector('#alert')
	alert.dataset.status = bad ? 'error' : 'success'
	alert.textContent = msg
	alert.style.bottom = '0'
	removeAlert = setTimeout(() => {
		clearAlert()
	}, 15000)
}

async function displayAdvancedCards() {
	// Sync from Canvas only when needed: when there are no cards yet (fresh
	// install) or when older cards predate the stored fullName field. Once
	// every card has a fullName this is a no-op and the table renders instantly.
	const needsSync = await new Promise((resolve) => {
		chrome.storage.sync.get('custom_cards', (s) => {
			const c = s.custom_cards || {}
			const ids = Object.keys(c)
			resolve(!ids.length || ids.some((id) => !c[id]?.fullName))
		})
	})
	if (needsSync) await sendFromPopup('getCards')
	chrome.storage.sync.get(['custom_cards'], (storage) => {
		const host = document.getElementById('course-visibility')
		if (!host) {
			console.error('Course list element not found')
			return
		}

		host.replaceChildren()
		const allCards = storage.custom_cards || {}
		const courseIds = Object.keys(allCards).filter(
			(id) => allCards[id] && typeof allCards[id] === 'object',
		)

		if (courseIds.length === 0) {
			const empty = document.createElement('p')
			empty.className = 'course-visibility-empty'
			empty.textContent = 'No courses found. Visit your Canvas dashboard to load courses.'
			host.appendChild(empty)
			return
		}

		const table = document.createElement('table')
		table.className = 'course-visibility-table'
		table.setAttribute('aria-labelledby', 'course-visibility-heading')

		const thead = document.createElement('thead')
		const headRow = document.createElement('tr')
		;[
			['Name', 'Course name'],
			['Card grid', 'Show this course on the dashboard card grid'],
			['Todo list', 'Show this course in the todo list'],
		].forEach(([label, title], index) => {
			const th = document.createElement('th')
			th.scope = 'col'
			th.textContent = label
			th.title = title
			if (index > 0) th.className = 'course-visibility-check'
			headRow.appendChild(th)
		})
		thead.appendChild(headRow)
		table.appendChild(thead)

		const tbody = document.createElement('tbody')
		courseIds.forEach((courseId) => {
			const course = allCards[courseId]
			const name = courseDisplayName(courseId, course)
			const row = document.createElement('tr')
			const nameCell = document.createElement('th')
			nameCell.scope = 'row'
			nameCell.textContent = name
			nameCell.title = name
			row.appendChild(nameCell)
			row.appendChild(
				courseVisibilityCell(courseId, name, 'card', !(course.hidden || course.hide)),
			)
			row.appendChild(
				courseVisibilityCell(courseId, name, 'todo', course.hide_todo !== true),
			)
			tbody.appendChild(row)
		})
		table.appendChild(tbody)
		host.appendChild(table)
	})
}

function courseVisibilityCell(courseId, name, kind, shown) {
	const cell = document.createElement('td')
	cell.className = 'course-visibility-check'
	const label = document.createElement('label')
	label.className = 'course-visibility-toggle'
	const input = document.createElement('input')
	input.type = 'checkbox'
	input.checked = shown
	const where = kind === 'card' ? 'card grid' : 'todo list'
	input.setAttribute('aria-label', `Show ${name} in the ${where}`)
	input.addEventListener('change', () => {
		updateCards(
			courseId,
			kind === 'card'
				? { hidden: !input.checked, hide: !input.checked }
				: { hide_todo: !input.checked },
		)
	})
	label.appendChild(input)
	cell.appendChild(label)
	return cell
}

function makeElement(element, location, options) {
	let creation = document.createElement(element)
	Object.keys(options).forEach((key) => {
		creation[key] = options[key]
	})
	location.appendChild(creation)
	return creation
}

async function sendFromPopup(message, options = {}) {
	const sendTo = async (query) => {
		const tabs = await chrome.tabs.query(query)
		let response = null
		for (const tab of tabs) {
			try {
				const res = await chrome.tabs.sendMessage(tab.id, {
					message: message,
					options: options,
				})
				if (res && response === null) response = res
			} catch (e) {
				// This tab is not running the content script.
			}
		}
		return response
	}
	// Prefer a Canvas tab in the settings window, but fall back to any window so
	// the settings page still reaches Canvas when it lives in its own window.
	const sameWindow = await sendTo({ currentWindow: true })
	if (sameWindow !== null) return sameWindow
	return await sendTo({})
}
