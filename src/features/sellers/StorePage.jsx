import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Form, PageHeader } from '../../components/ui'
import CoverageEditor from './CoverageEditor'
import StoreFields from './StoreFields'
import { saveStore } from './sellers.service'

export default function StorePage({ tab }) {
  const { seller, setSeller } = useOutletContext()
  const [store, setStore] = useState(seller.store)
  const [coverage, setCoverage] = useState(seller.coverage)
  const [editingArea, setEditingArea] = useState(false)
  const [expectedUpdatedAt, setExpectedUpdatedAt] = useState(seller.updatedAt)
  return <>
    <PageHeader title={tab === 'coverage' ? 'Delivery Coverage' : 'Business Profile'}
      description={tab === 'coverage' ? 'Manage your shop pin, delivery radius and excluded areas.' : 'Manage business details, opening hours and store availability.'} />
    <section className="panel max-w-4xl p-5">
      <Form onSave={async () => {
        if (editingArea) throw new Error('Save or cancel the excluded area first.')
        const updated = await saveStore({
          ...(tab === 'coverage' ? { coverage } : { store }), expectedUpdatedAt,
        })
        setExpectedUpdatedAt(updated.updatedAt)
        setSeller(updated)
      }}>
        {tab === 'coverage' ? <CoverageEditor value={coverage} onChange={setCoverage} onEditingChange={setEditingArea} locate />
          : <StoreFields store={store} onChange={setStore} />}
      </Form>
    </section>
  </>
}
