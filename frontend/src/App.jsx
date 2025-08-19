import React, { useEffect, useMemo, useState } from 'react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { io } from 'socket.io-client'
import axios from 'axios'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

const STAGES = ['Applied', 'Interview', 'Offer', 'Rejected']
const COLORS = ['#3182CE', '#38A169', '#D69E2E', '#E53E3E']

function StageColumn({ title, items, onEdit, onDelete }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-3 w-72">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-xs text-gray-500">{items.length}</span>
      </div>
      <Droppable droppableId={title}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2 min-h-[40px]">
            {items.map((app, index) => (
              <Draggable draggableId={app._id} index={index} key={app._id}>
                {(dragProvided) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    {...dragProvided.dragHandleProps}
                    className="p-3 rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
                  >
                    <div className="font-medium">{app.candidateName}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{app.role}</div>
                    <div className="text-xs text-gray-500">{app.yearsOfExperience} yrs exp</div>
                    <div className="mt-2 flex gap-2">
                      {app.resumeLink && (
                        <a className="text-xs text-blue-600" href={app.resumeLink} target="_blank" rel="noreferrer">Resume</a>
                      )}
                      <button className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100" onClick={() => onEdit(app)}>Edit</button>
                      <button className="text-xs bg-red-600" onClick={() => onDelete(app._id)}>Delete</button>
                    </div>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}

function NewApplicationForm({ onCreate }) {
  const [form, setForm] = useState({ candidateName: '', role: '', yearsOfExperience: '', resumeLink: '', stage: 'Applied' })
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form, yearsOfExperience: Number(form.yearsOfExperience) }
      await onCreate(payload)
      setForm({ candidateName: '', role: '', yearsOfExperience: '', resumeLink: '', stage: 'Applied' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-3 bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <input placeholder="Candidate Name" value={form.candidateName} onChange={e => setForm({ ...form, candidateName: e.target.value })} required />
      <input placeholder="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required />
      <input placeholder="Years of Experience" type="number" min="0" value={form.yearsOfExperience} onChange={e => setForm({ ...form, yearsOfExperience: e.target.value })} required />
      <input placeholder="Resume URL" value={form.resumeLink} onChange={e => setForm({ ...form, resumeLink: e.target.value })} />
      <select value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })}>
        {STAGES.map(s => <option key={s}>{s}</option>)}
      </select>
      <div className="flex items-center justify-end">
        <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Candidate'}</button>
      </div>
    </form>
  )
}

function Dashboard({ applications }) {
  const byStage = useMemo(() => {
    const counts = STAGES.map(stage => ({ stage, count: applications.filter(a => a.stage === stage).length }))
    return counts
  }, [applications])

  const experienceStats = useMemo(() => {
    const total = applications.length
    const avg = total ? (applications.reduce((s, a) => s + (a.yearsOfExperience || 0), 0) / total) : 0
    const max = applications.reduce((m, a) => Math.max(m, a.yearsOfExperience || 0), 0)
    return { total, avg: Number(avg.toFixed(1)), max }
  }, [applications])

  const barData = byStage.map((x) => ({ name: x.stage, value: x.count }))
  const pieData = byStage.map((x, i) => ({ name: x.stage, value: x.count, color: COLORS[i] }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
        <h3 className="font-semibold mb-2">Pipeline (Bar)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#3182CE" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
        <h3 className="font-semibold mb-2">Pipeline (Pie)</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80}>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
        <h3 className="font-semibold mb-2">Experience Stats</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded bg-gray-50 dark:bg-gray-900">
            <div className="text-2xl font-bold">{experienceStats.total}</div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          <div className="p-3 rounded bg-gray-50 dark:bg-gray-900">
            <div className="text-2xl font-bold">{experienceStats.avg}</div>
            <div className="text-xs text-gray-500">Avg Exp</div>
          </div>
          <div className="p-3 rounded bg-gray-50 dark:bg-gray-900">
            <div className="text-2xl font-bold">{experienceStats.max}</div>
            <div className="text-xs text-gray-500">Max Exp</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [applications, setApplications] = useState([])
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  async function load() {
    const res = await axios.get(`${API_BASE}/api/applications`)
    setApplications(res.data.applications || [])
  }

  async function createApplication(payload) {
    await axios.post(`${API_BASE}/api/applications`, payload)
    // rely on socket to refresh, but also optimistic fetch
    await load()
  }

  async function updateStage(id, stage) {
    await axios.put(`${API_BASE}/api/applications/${id}/stage`, { stage })
  }

  async function remove(id) {
    await axios.delete(`${API_BASE}/api/applications/${id}`)
    await load()
  }

  useEffect(() => {
    load()
    const socket = io(API_BASE)
    socket.on('applications_updated', () => {
      load()
    })
    return () => socket.close()
  }, [])

  const columns = useMemo(() => {
    const groups = Object.fromEntries(STAGES.map(s => [s, []]))
    for (const app of applications) {
      groups[app.stage].push(app)
    }
    return groups
  }, [applications])

  function onDragEnd(result) {
    const { destination, source, draggableId } = result
    if (!destination) return
    const destStage = destination.droppableId
    const srcStage = source.droppableId
    if (destStage === srcStage) return
    updateStage(draggableId, destStage)
  }

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Job Application Tracker + Analytics</h1>
        <div className="flex items-center gap-2">
          <button className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100" onClick={() => setDark(v => !v)}>
            {dark ? 'Light' : 'Dark'} Mode
          </button>
        </div>
      </div>

      <NewApplicationForm onCreate={createApplication} />

      <div className="overflow-x-auto">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4 min-w-[980px]">
            {STAGES.map((stage) => (
              <StageColumn key={stage} title={stage} items={columns[stage] || []} onEdit={() => {}} onDelete={remove} />
            ))}
          </div>
        </DragDropContext>
      </div>

      <Dashboard applications={applications} />
    </div>
  )
}


