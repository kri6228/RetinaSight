import { useEffect, useState } from 'react'
import { Search, ShieldAlert, Clock, Loader2 } from 'lucide-react'
import { api } from '../../lib/api'

export default function SuperAuditPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchAuditLogs = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const res = await api.getAuditLogs({
        search: search || undefined,
        page: 1,
        limit: 100
      })
      if (res.success && res.data) {
        setLogs(res.data.logs || [])
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to retrieve system audit logs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAuditLogs()
  }, [search])

  const getActionStyles = (action: string) => {
    if (action.includes('CREATED') || action.includes('UPLOADED')) {
      return 'bg-success/10 border-success/35 text-success'
    }
    if (action.includes('CHANGED') || action.includes('UPDATED')) {
      return 'bg-warning/10 border-warning/35 text-[#C58A3B]'
    }
    return 'bg-[#EAF3F7] border-[#CEDDE3] text-[#2878A5]'
  }

  return (
    <div className="space-y-6 text-left pb-10 select-none animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="border-b border-clinicalBorder/50 pb-5">
        <h1 className="text-2xl font-extrabold text-primaryNavy tracking-tight">System Audit Logs</h1>
        <p className="text-[13px] text-secondaryText mt-0.5">Global audit trails tracking platform events, integrations, and administration activities.</p>
      </div>

      {/* Filter panel */}
      <div className="bg-white border border-clinicalBorder rounded-lg p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between">
        <div className="relative flex-1 max-w-md w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/50">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Actor, Event, or Target..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 border border-clinicalBorder rounded bg-[#FAFBFA] text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-[#238B8E] focus:ring-1 focus:ring-[#238B8E] transition-all"
          />
        </div>
        
        <div className="hidden sm:flex items-center gap-2 text-secondaryText/60 text-[12px] font-mono leading-none">
          <ShieldAlert className="w-4 h-4" />
          <span>Audit trail is immutable</span>
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-critical/10 border border-critical/20 text-critical text-[13px] p-3.5 rounded-lg font-medium">
          {errorMessage}
        </div>
      )}

      {/* Logs timeline layout */}
      <div className="bg-white border border-clinicalBorder rounded-lg shadow-sm overflow-hidden min-h-[250px] relative flex flex-col justify-between">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-secondaryText">
            <Loader2 className="w-8 h-8 animate-spin text-medicalBlue" />
            <span className="text-[13px] font-medium">Loading system audit trails...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center text-secondaryText text-[13.5px]">
            No platform events recorded match the query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-clinicalBorder/80 bg-clinicalBg/30 text-secondaryText font-bold">
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Action Type</th>
                  <th className="py-3 px-4">Target Resource</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-clinicalBg">
                {logs.map((log) => {
                  const actorName = log.actor ? `${log.actor.firstName} ${log.actor.lastName}` : 'System'
                  
                  return (
                    <tr key={log.id} className="hover:bg-clinicalBg/45 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[11px] text-secondaryText">#{log.id.substring(0, 8).toUpperCase()}</td>
                      <td className="py-3.5 px-4 font-bold text-primaryNavy">{actorName}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded border text-[10.5px] font-bold uppercase tracking-wider ${getActionStyles(log.action)}`}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-secondaryText font-semibold">{log.entityType} ({log.entityId.substring(0, 8)})</td>
                      <td className="py-3.5 px-4 text-secondaryText/80">
                        <span className="inline-flex items-center gap-1 text-[11.5px]">
                          <Clock className="w-3.5 h-3.5 text-secondaryText/50 shrink-0" />
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  )
}
