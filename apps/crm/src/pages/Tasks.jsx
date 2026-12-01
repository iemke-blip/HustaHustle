import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase.js'
import { fmtDate } from '../labels.js'

export default function Tasks({ profile }) {
  const [tasks, setTasks] = useState(null)
  const [mineOnly, setMineOnly] = useState(true)

  const load = useCallback(async () => {
    let q = supabase
      .from('tasks')
      .select('id, title, due_at, owner_id, owners(name, email, houses(name))')
      .is('done_at', null)
      .order('due_at', { nullsFirst: false })
    if (mineOnly) q = q.eq('assigned_to', profile.id)
    const { data } = await q
    setTasks(data || [])
  }, [mineOnly, profile.id])

  useEffect(() => { load() }, [load])

  async function finish(t) {
    await supabase.from('tasks').update({ done_at: new Date().toISOString() }).eq('id', t.id)
    if (t.owner_id) await supabase.from('events').insert({ owner_id: t.owner_id, actor: profile.id, kind: 'taak_af', data: { titel: t.title } })
    load()
  }

  const now = Date.now()

  return (
    <>
      <div className="row between">
        <h1>Open taken</h1>
        <label style={{ flexDirection: 'row', alignItems: 'center', margin: 0 }}>
          <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} /> Alleen mijn taken
        </label>
      </div>
      {tasks === null ? <p>Laden…</p> : tasks.length === 0 ? <p className="muted">Geen open taken.</p> : (
        <div className="tablewrap">
          <table>
            <thead><tr><th></th><th>Taak</th><th>Lead</th><th>Wanneer</th></tr></thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td style={{ width: 32 }}><input type="checkbox" onChange={() => finish(t)} /></td>
                  <td>{t.title}</td>
                  <td>{t.owner_id ? <Link to={`/lead/${t.owner_id}`}>{t.owners?.houses?.[0]?.name || t.owners?.name || t.owners?.email || 'Lead'}</Link> : '–'}</td>
                  <td className={t.due_at && new Date(t.due_at).getTime() < now ? 'error small' : 'small'}>{fmtDate(t.due_at) || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
