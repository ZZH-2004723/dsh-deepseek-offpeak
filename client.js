window.__ModuleLoader__.load({
  id: '@local/dsh-deepseek-offpeak',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'deepseek.offpeak'
    const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000
    const DAY_MS = 24 * 60 * 60 * 1000

    // Official mainland China public-holiday periods, inclusive Beijing calendar dates.
    // 2026: 国办发明电〔2025〕7号; 2027: 国办发明电〔2026〕10号.
    const HOLIDAY_RANGES = [
      ['2026-01-01', '2026-01-03'],
      ['2026-02-15', '2026-02-23'],
      ['2026-04-04', '2026-04-06'],
      ['2026-05-01', '2026-05-05'],
      ['2026-06-19', '2026-06-21'],
      ['2026-09-25', '2026-09-27'],
      ['2026-10-01', '2026-10-07'],
      ['2027-01-01', '2027-01-03'],
      ['2027-02-05', '2027-02-13'],
      ['2027-04-03', '2027-04-05'],
      ['2027-05-01', '2027-05-05'],
      ['2027-06-09', '2027-06-09'],
      ['2027-09-15', '2027-09-15'],
      ['2027-10-01', '2027-10-07'],
    ]

    const HOLIDAYS = new Set()
    for (const [start, end] of HOLIDAY_RANGES) {
      let cursor = Date.parse(start + 'T00:00:00Z')
      const finish = Date.parse(end + 'T00:00:00Z')
      while (cursor <= finish) {
        HOLIDAYS.add(new Date(cursor).toISOString().slice(0, 10))
        cursor += DAY_MS
      }
    }
    const COVERED_YEARS = new Set(Array.from(HOLIDAYS, key => Number(key.slice(0, 4))))

    const en = {
      caption: 'DeepSeek API off-peak pricing',
      active: 'Half-price window is active',
      inactive: 'Not in the half-price window',
      badgeHalf: '50% off',
      badgePeak: 'Peak',
      untilHalf: 'Half price starts in',
      untilPeak: 'Peak starts in',
      weekendAllDay: 'Weekend · half price all day',
      holidayAllDay: 'Public holiday · half price all day',
      offpeakFallback: 'Off-peak · half price',
      hourUnit: 'h',
      minuteUnit: 'm',
      lessThanMinute: '<1m',
      tooltip: 'Peak hours: Mon–Fri 09:00–12:00 and 14:00–18:00 Beijing time, excluding Chinese public holidays. All other hours are half price.',
      scope: 'Applies to model token usage only; separately priced search, fetch, and speech are not included.',
      beijingTime: 'Beijing time',
      holidayTableMissing: 'The public-holiday table does not cover this year.',
      ariaLabel: 'DeepSeek off-peak pricing status',
    }

    const zh = {
      caption: 'DeepSeek API 半价时段',
      active: '当前是半价时段',
      inactive: '当前不是半价时段',
      badgeHalf: '5 折',
      badgePeak: '全价',
      untilHalf: '距半价还有',
      untilPeak: '距高峰还有',
      weekendAllDay: '周末 · 全天半价',
      holidayAllDay: '法定节假日 · 全天半价',
      offpeakFallback: '空闲时段 · 半价',
      hourUnit: '小时',
      minuteUnit: '分',
      lessThanMinute: '不到 1 分钟',
      tooltip: '高峰时段：北京时间周一至周五 09:00–12:00、14:00–18:00（不含中国法定节假日）；其余时段均为半价。',
      scope: '仅适用于模型 Token 用量；搜索、网页抓取、语音等单独计费项不适用。',
      beijingTime: '北京时间',
      holidayTableMissing: '法定节假日表未覆盖当前年份。',
      ariaLabel: 'DeepSeek 半价时段状态',
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function dateKey(year, month, day) {
      return year + '-' + pad2(month) + '-' + pad2(day)
    }

    function addDays(year, month, day, offset) {
      const date = new Date(Date.UTC(year, month - 1, day + offset))
      return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    }

    function dayInfo(year, month, day) {
      const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
      const weekend = weekday === 0 || weekday === 6
      const holiday = HOLIDAYS.has(dateKey(year, month, day))
      return {
        year,
        month,
        day,
        weekday,
        weekend,
        holiday,
        peakDay: !weekend && !holiday,
      }
    }

    function beijingParts(now) {
      const date = new Date(now + BEIJING_OFFSET_MS)
      return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
        weekday: date.getUTCDay(),
        minuteOfDay: date.getUTCHours() * 60 + date.getUTCMinutes(),
      }
    }

    function beijingTime(year, month, day, hour) {
      return Date.UTC(year, month - 1, day, hour - 8, 0, 0, 0)
    }

    function findNextPeakStart(now, parts) {
      for (let offset = 0; offset < 370; offset += 1) {
        const date = addDays(parts.year, parts.month, parts.day, offset)
        const info = dayInfo(date[0], date[1], date[2])
        if (!info.peakDay) continue
        const morning = beijingTime(date[0], date[1], date[2], 9)
        const afternoon = beijingTime(date[0], date[1], date[2], 14)
        if (morning > now) return morning
        if (afternoon > now) return afternoon
      }
      return null
    }

    function classify(now) {
      const parts = beijingParts(now)
      const info = dayInfo(parts.year, parts.month, parts.day)
      const inPeakWindow = (parts.minuteOfDay >= 9 * 60 && parts.minuteOfDay < 12 * 60)
        || (parts.minuteOfDay >= 14 * 60 && parts.minuteOfDay < 18 * 60)
      const peak = info.peakDay && inPeakWindow
      let reason
      let nextChange = null
      if (peak) {
        reason = 'peak'
        nextChange = beijingTime(parts.year, parts.month, parts.day, parts.minuteOfDay < 12 * 60 ? 12 : 18)
      } else if (info.weekend) {
        reason = 'weekend'
      } else if (info.holiday) {
        reason = 'holiday'
      } else {
        reason = 'offpeak'
        nextChange = findNextPeakStart(now, parts)
      }
      return {
        peak,
        reason,
        nextChange,
        coverage: COVERED_YEARS.has(parts.year),
        year: parts.year,
        month: parts.month,
        day: parts.day,
        minuteOfDay: parts.minuteOfDay,
      }
    }

    function formatDuration(ms, t) {
      const totalMinutes = Math.max(0, Math.ceil(ms / 60000))
      if (totalMinutes <= 0) return t('lessThanMinute')
      const hours = Math.floor(totalMinutes / 60)
      const minutes = totalMinutes % 60
      if (hours > 0) {
        const hourText = hours + t('hourUnit')
        return minutes > 0 ? hourText + ' ' + minutes + t('minuteUnit') : hourText
      }
      return totalMinutes + t('minuteUnit')
    }

    function beijingClock(now) {
      const date = new Date(now + BEIJING_OFFSET_MS)
      return pad2(date.getUTCHours()) + ':' + pad2(date.getUTCMinutes())
    }

    function useClock() {
      const [now, setNow] = React.useState(function () { return Date.now() })
      React.useEffect(function () {
        let timer
        function tick() { setNow(Date.now()) }
        timer = setInterval(tick, 15000)
        function onVisibility() {
          if (document.visibilityState === 'visible') tick()
        }
        document.addEventListener('visibilitychange', onVisibility)
        return function () {
          clearInterval(timer)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, [])
      return now
    }

    const CSS = [
      'div:has(> div[data-slot="sidebar.footer.action"] .dsh-offpeak:not(.dsh-offpeak--rail)){display:flex !important;flex-direction:column !important;align-items:stretch !important;justify-content:flex-start !important;gap:0 !important;width:100% !important;max-width:none !important;min-width:0 !important;box-sizing:border-box !important;}',
      '.dsh-offpeak{flex:0 0 auto;position:relative;box-sizing:border-box;width:calc(100% - 16px);margin:4px 8px 0;padding:8px 10px;display:flex;align-items:center;gap:10px;min-width:0;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;text-align:left;}',
      '.dsh-offpeak:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}',
      '.dsh-offpeak--rail{flex:none;width:36px;height:36px;margin:4px 0 0;padding:0;justify-content:center;border-radius:10px;}',
      '.dsh-offpeak__glyph{flex:none;width:28px;height:28px;display:grid;place-items:center;border-radius:7px;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 14%,transparent);}',
      '.dsh-offpeak[data-state="offpeak"] .dsh-offpeak__glyph{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 14%,transparent);}',
      '.dsh-offpeak--rail .dsh-offpeak__glyph{width:28px;height:28px;}',
      '.dsh-offpeak__copy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;}',
      '.dsh-offpeak__head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}',
      '.dsh-offpeak__caption{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:14px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-offpeak__badge{flex:none;padding:0 6px;border:1px solid currentColor;border-radius:999px;font-size:10px;line-height:14px;font-weight:500;color:var(--dsw-alias-state-warn-primary);}',
      '.dsh-offpeak[data-state="offpeak"] .dsh-offpeak__badge{color:var(--dsw-alias-state-success-primary);}',
      '.dsh-offpeak__body{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:7px;row-gap:1px;min-width:0;}',
      '.dsh-offpeak__status{display:inline-flex;align-items:center;gap:6px;font-size:13px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary);}',
      '.dsh-offpeak__dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-warn-primary);}',
      '.dsh-offpeak[data-state="offpeak"] .dsh-offpeak__dot{background:var(--dsw-alias-state-success-primary);}',
      '.dsh-offpeak__meta{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap;}',
      '.dsh-offpeak__policy{position:absolute;left:0;right:0;bottom:calc(100% + 6px);z-index:20;box-sizing:border-box;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-size:11px;line-height:16px;white-space:pre-line;pointer-events:none;opacity:0;visibility:hidden;}',
      '.dsh-offpeak:hover .dsh-offpeak__policy,.dsh-offpeak:focus .dsh-offpeak__policy{opacity:1;visibility:visible;}',
    ].join('')

    function ClockGlyph() {
      return h('svg', {
        width: 20,
        height: 20,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': 'true',
      },
      h('circle', { cx: 12, cy: 12, r: 8.5, stroke: 'currentColor', strokeWidth: 1.7 }),
      h('path', {
        d: 'M12 7.2V12l3.2 2',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    function OffpeakStatus(props) {
      const t = props.t
      const wide = props.wide
      const now = useClock()
      const status = classify(now)
      let meta
      if (status.peak) {
        meta = t('untilHalf') + ' ' + formatDuration(status.nextChange - now, t)
      } else if (status.reason === 'weekend') {
        meta = t('weekendAllDay')
      } else if (status.reason === 'holiday') {
        meta = t('holidayAllDay')
      } else if (status.nextChange !== null) {
        meta = t('untilPeak') + ' ' + formatDuration(status.nextChange - now, t)
      } else {
        meta = t('offpeakFallback')
      }
      const title = status.peak ? t('inactive') : t('active')
      const badge = status.peak ? t('badgePeak') : t('badgeHalf')
      let tooltip = t('tooltip') + '\n' + t('scope') + '\n' + t('beijingTime') + ' ' + beijingClock(now)
      if (!status.coverage) tooltip += '\n' + t('holidayTableMissing')

      if (!wide) {
        return h(React.Fragment, null,
          h('style', { key: 'style' }, CSS),
          h('div', {
            key: 'rail',
            className: 'dsh-offpeak dsh-offpeak--rail',
            'data-state': status.peak ? 'peak' : 'offpeak',
            role: 'img',
            'aria-label': t('ariaLabel') + ': ' + title + '. ' + meta,
            title: tooltip,
          },
          h('span', { className: 'dsh-offpeak__glyph' }, h(ClockGlyph))))
      }

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('section', {
          key: 'card',
          className: 'dsh-offpeak',
          'data-state': status.peak ? 'peak' : 'offpeak',
          tabIndex: 0,
          'aria-describedby': 'dsh-offpeak-policy',
        },
        h('span', { className: 'dsh-offpeak__glyph', 'aria-hidden': 'true' }, h(ClockGlyph)),
        h('span', { className: 'dsh-offpeak__copy' },
          h('span', { className: 'dsh-offpeak__head' },
            h('span', { className: 'dsh-offpeak__caption' }, t('caption')),
            h('span', { className: 'dsh-offpeak__badge' }, badge)),
          h('span', { className: 'dsh-offpeak__body' },
            h('span', { className: 'dsh-offpeak__status' },
              h('span', { className: 'dsh-offpeak__dot', 'aria-hidden': 'true' }),
              title),
            h('span', { className: 'dsh-offpeak__meta' }, meta))),
        h('span', {
          id: 'dsh-offpeak-policy',
          className: 'dsh-offpeak__policy',
          role: 'tooltip',
        }, tooltip)))
    }

    function apply(ctx) {
      ctx.effect(function () {
        return ctx.locale.register(NS, { en, zh })
      }, 'deepseek-offpeak: locale')
      ctx.slots.inject('sidebar.footer.action', function () {
        return ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'deepseek-offpeak',
          order: 3,
          locale: NS,
        }, OffpeakStatus)
      })
    }

    return {
      inject: ['slots', 'locale'],
      apply,
      __internals: {
        classify,
        formatDuration,
        HOLIDAY_RANGES,
        COVERED_YEARS,
      },
    }
  },
})
