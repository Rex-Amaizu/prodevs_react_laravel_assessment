import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BriefcaseBusiness, Check, ChevronDown, Layers, X, Inbox, CircleCheck } from 'lucide-react'
import { getRoles, getQueue, decide, type Applicant, type Role, type Decision } from './api'
import '@fontsource-variable/inter/index.css'
import '../css/app.css'

const filters = ['All', 'New', 'Shortlisted', 'Declined'] as const

function Dashboard() {
    const [roles, setRoles] = useState<Role[]>([])
    const [role, setRole] = useState(0)
    const [rows, setRows] = useState<Applicant[]>([])
    const [filter, setFilter] = useState<typeof filters[number]>('All')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState<number>()
    const [notice, setNotice] = useState('')

    useEffect(() => {
        let active = true
        async function load() {
            try {
                const options = await getRoles()
                if (!active) return
                setRoles(options)
                if (options.length) await selectRole(options[0].id)
                else setLoading(false)
            } catch {
                setLoading(false)
                setError('Could not load roles.')
            }
        }
        load()
        return () => { active = false }
    }, [])

    async function selectRole(id: number) {
        setRole(id)
        setRows([])
        setFilter('All')
        setError('')
        setNotice('')
        setLoading(true)
        try { setRows(await getQueue(id)) }
        catch { setError('Could not load applications.') }
        finally { setLoading(false) }
    }

    async function review(row: Applicant, decision: Decision) {
        setSaving(row.id)
        setNotice('')
        try {
            const saved = await decide(row.id, decision)
            setRows(previous => previous.map(item => item.id === saved.id ? {...item, status: saved.status} : item))
            setNotice(row.name + ' · ' + saved.status)
        } catch (e) {
            setNotice(row.name + ' · ' + (e instanceof Error && e.message.startsWith('Already reviewed') ? e.message : 'Could not confirm the save. Refresh before retrying.'))
        } finally { setSaving(undefined) }
    }

    const title = roles.find(item => item.id === role)?.title
    const visible = rows.filter(row => filter === 'All' || row.status === filter)
    return <>
        <header><div className="wrap flex items-center gap-3">
            <span className="logo"><Layers size={21}/></span><strong>ProDevs</strong>
            <span className="ml-auto text-sm text-slate-600">Recruiter</span><span className="avatar user">R</span>
        </div></header>
        <main className="wrap">
            <section className="flex items-center justify-between flex-wrap gap-5">
                <div><h1>Applications</h1><p>Review applicants and record your decisions.</p></div>
                <label className="relative">
                    <BriefcaseBusiness size={17}/><select aria-label="Role" value={role} disabled={loading || !!saving}
                        onChange={event => selectRole(Number(event.target.value))}>
                        {roles.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
                    </select><ChevronDown size={16}/>
                </label>
            </section>
            <div className="panel">
                <nav aria-label="Filter by status">{filters.map(value =>
                    <button key={value} aria-pressed={value === filter} onClick={() => setFilter(value)}>
                        {value}<span>{rows.filter(row => value === 'All' || row.status === value).length}</span>
                    </button>)}</nav>
                <div role="status" className={notice ? 'notice' : 'sr-only'}>{notice}</div>
                {loading ? <div className="empty" role="status">Loading applications…</div> :
                error ? <div role="alert" className="empty">{error} <button onClick={() => location.reload()}>Retry</button></div> :
                !visible.length ? <div className="empty"><Inbox className="mx-auto mb-3"/>No applications match this filter.</div> :
                <table><thead><tr><th>Applicant</th><th>Role</th><th>Status</th><th>Decision</th></tr></thead>
                <tbody>{visible.map(row => <tr key={row.id}>
                    <td><div className="flex items-center gap-3"><span aria-hidden className={'avatar tone' + (row.id % 5)}>
                        {row.name.split(' ').map(word => word[0]).join('')}</span>{row.name}</div></td>
                    <td>{title}</td>
                    <td><span className={'badge ' + row.status}>{row.status}</span></td>
                    <td><div className="actions">
                        {row.status !== 'New' ? <><CircleCheck size={15}/> Reviewed</> :
                         saving === row.id ? 'Saving…' : <>
                            <button disabled={!!saving} onClick={() => review(row, 'Shortlisted')}><Check/> Shortlist</button>
                            <button disabled={!!saving} onClick={() => review(row, 'Declined')}><X/> Decline</button>
                        </>}
                    </div></td>
                </tr>)}</tbody></table>}
            </div>
        </main>
    </>
}

createRoot(document.getElementById('root')!).render(<Dashboard/>)
