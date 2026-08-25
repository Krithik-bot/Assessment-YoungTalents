import { useState } from 'react'
import SplashScreen from './components/SplashScreen.jsx'
import WizardShell from './components/WizardShell.jsx'
import AssessmentList from './components/AssessmentList.jsx'
import AssessmentDetail from './components/AssessmentDetail.jsx'
import { deleteAssessment } from './lib/db.js'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [view, setView] = useState('list') // 'list' | 'detail' | 'wizard'
  const [activeRecord, setActiveRecord] = useState(null)

  const goToList = () => {
    setActiveRecord(null)
    setView('list')
  }

  const openDetail = (record) => {
    setActiveRecord(record)
    setView('detail')
  }

  const openEdit = (record) => {
    setActiveRecord(record)
    setView('wizard')
  }

  const openNew = () => {
    setActiveRecord(null)
    setView('wizard')
  }

  const handleDeleteFromDetail = async () => {
    await deleteAssessment(activeRecord.id)
    goToList()
  }

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (view === 'wizard') {
    return <WizardShell editRecord={activeRecord} onDone={goToList} />
  }

  if (view === 'detail' && activeRecord) {
    return (
      <AssessmentDetail
        record={activeRecord}
        onBack={goToList}
        onEdit={() => openEdit(activeRecord)}
        onDelete={handleDeleteFromDetail}
      />
    )
  }

  return <AssessmentList onStartNew={openNew} onOpenDetail={openDetail} onEdit={openEdit} />
}
