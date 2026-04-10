import React, { useState, useEffect, useCallback } from 'react'
import { useSurveillance } from '../../context/SurveillanceContext'
import { getAlerts } from '../../services/api'

const SEV_CFG = {
  Critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)'  },
  High:     { color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  Medium:   { color: '#eab308', bg: 'rgba(234,179,8,0.1)'  },
  Low:      { color: '#3db87a', bg: 'rgba(61,184,122,0.1)' },
}

function exportCSV(rows) {
  const header = 'Time,Zone,Camera,Type,Message,Severity,Status,Risk\n'
  const body = rows.map(a =>
    [a.timestamp, a.zone, a.camera_id || '', a.type, `"${a.message}"`, a.severity, a.status, a.risk_score ?? ''].join(',')
  ).join('\n')
  const blob = new Blob([header + body], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = `alerts_${Date.now()}.csv`; a.click()
  URL.revokeObjectURL(url)
}

function riskToSeverity(risk) {
  if (!risk && risk !== 0) return 'Low'
  if (risk >= 70) return 'Critical'
  if (risk >= 40) return 'Medium'
  return 'Low'
}

export default function AlertCenter() {
  const { alerts: ctxAlerts, t } = useSurveillance()
  const [sevFilter, setSevFilter]       = useState('All')
  const [zoneFilter, setZoneFilter]     = useState('All')
  const [zoneTypeFilter, setZoneTypeFilter] = useState('All')
  const [page, setPage]             = useState(1)
  const [historyAlerts, setHistoryAlerts] = useState([])
  const PER_PAGE = 20

  // Merge context (real-time) + history (paginated from API)
  const allAlerts = [...ctxAlerts, ...historyAlerts.filter(h => !ctxAlerts.find(c => c.id === h.id))]

  useEffect(() => {
    // GET /api/alerts?limit=N → { alerts: [...] }
    // Fields: id, camera_id, location, risk, confidence, image_path, message, timestamp
    getAlerts(PER_PAGE * page)
      .then(data => {
        if (data?.alerts) {
          const normalized = data.alerts.map(a => ({
            ...a,
            zone:       a.location   || '—',
            risk_score: a.risk       ?? 0,
            severity:   riskToSeverity(a.risk),
            status:     'Resolved',
            type:       a.alert_type || 'Intrusion',
            zone_type:  a.zone_type  || null,
            alert_type: a.alert_type || null,
            timestamp:  a.timestamp ? new Date(a.timestamp).toLocaleTimeString('en-GB', { hour12: false }) : '—',
          }))
          setHistoryAlerts(normalized)
        }
      })
      .catch(() => {/* use context data */})
  }, [page, sevFilter])

  const zones = ['All', ...new Set(allAlerts.map(a => a.zone).filter(Boolean))]
  const sevs  = ['All', 'Critical', 'High', 'Medium', 'Low']

  const filtered = allAlerts.filter(a =>
    (sevFilter      === 'All' || a.severity  === sevFilter) &&
    (zoneFilter     === 'All' || a.zone      === zoneFilter) &&
    (zoneTypeFilter === 'All' || a.zone_type === zoneTypeFilter)
  )

  return (
    <div className="page-inner">
      {/* Summary */}
      <div className="stats-row">
        {['Critical','High','Medium','Low'].map(s => {
          const count = allAlerts.filter(a => a.severity === s).length
          const cfg = SEV_CFG[s]
          return (
            <div key={s} className="stat-card" style={{ borderLeftColor: cfg.color }}>
              <div className="stat-val" style={{ color: cfg.color }}>{count}</div>
              <div className="stat-label">{s}</div>
            </div>
          )
        })}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">{t('Severity','गंभीरता')}</label>
          <select className="filter-select" value={sevFilter} onChange={e => { setSevFilter(e.target.value); setPage(1) }}>
            {sevs.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">{t('Zone Type','क्षेत्र प्रकार')}</label>
          <select className="filter-select" value={zoneTypeFilter} onChange={e => setZoneTypeFilter(e.target.value)}>
            {['All','restricted','safe','normal'].map(z => <option key={z}>{z}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">{t('Zone','क्षेत्र')}</label>
          <select className="filter-select" value={zoneFilter} onChange={e => setZoneFilter(e.target.value)}>
            {zones.map(z => <option key={z}>{z}</option>)}
          </select>
        </div>
        <div className="filter-spacer" />
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="export-btn-lg" onClick={() => exportCSV(filtered)}>⬇ CSV</button>
          <button className="export-btn-lg" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
          <span style={{ padding: '7px 8px', fontSize: 11, color: 'var(--text-dim)' }}>p{page}</span>
          <button className="export-btn-lg" onClick={() => setPage(p => p + 1)}>›</button>
        </div>
      </div>

      {/* Table */}
      <div className="alert-table-wrap">
        <div className="alert-table-head">
          <span>{t('Time','समय')}</span>
          <span>{t('Camera','कैमरा')}</span>
          <span>{t('Zone Type','क्षेत्र प्रकार')}</span>
          <span>{t('Alert Type','अलर्ट प्रकार')}</span>
          <span>{t('Message','संदेश')}</span>
          <span>{t('Severity','गंभीरता')}</span>
          <span>{t('Risk','जोखिम')}</span>
          <span>{t('Action','कार्रवाई')}</span>
        </div>
        <div className="alert-table-body">
          {filtered.map((a, i) => {
            const cfg = SEV_CFG[a.severity] || SEV_CFG.Low
            const ztColor = a.zone_type === 'restricted' ? '#ef4444'
              : a.zone_type === 'safe' ? '#eab308' : '#00d4ff'
            return (
              <div key={a.id} className={`alert-table-row ${i === 0 ? 'row-new' : ''}`} style={{ borderLeftColor: cfg.color }}>
                <span className="col-mono">{a.timestamp}</span>
                <span className="col-mono col-bold">{a.camera_id || '—'}</span>
                <span className="col-mono" style={{ color: ztColor, fontWeight: 700, fontSize: 9, letterSpacing: 1 }}>
                  {a.zone_type?.toUpperCase() || '—'}
                </span>
                <span style={{ fontSize: 11 }}>{a.alert_type || a.type || '—'}</span>
                <span className="col-msg">{a.message}</span>
                <span className="col-sev" style={{ color: cfg.color, background: cfg.bg }}>{a.severity}</span>
                <span className="col-mono" style={{ color: a.risk_score > 70 ? '#ef4444' : a.risk_score > 40 ? '#eab308' : '#22c55e' }}>
                  {a.risk_score ?? '—'}
                </span>
                <span className="col-actions">
                  <button className="tbl-btn">View</button>
                  <button className="tbl-btn tbl-btn-ack">Ack</button>
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
