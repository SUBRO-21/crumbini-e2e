import type { Metadata } from 'next'
import { ART_NAMES, TONES, listCategories, type CategoryDoc } from '@crumbini/db'
import { ActionForm } from '@/components/ActionForm'
import { requireAdmin } from '@/lib/auth'
import { changeCategoryArchived, saveCategory } from './actions'

export const metadata: Metadata = { title: 'Categories' }

function CategoryFields({ category, prefix, order }: { category?: CategoryDoc; prefix: string; order: number }) {
  const id = (name: string) => `${prefix}-${name}`
  return (
    <div className="form-grid">
      <div className="field">
        <label htmlFor={id('name')}>Name</label>
        <input id={id('name')} name="name" className="input" maxLength={40} defaultValue={category?.name} />
      </div>
      <div className="field">
        <label htmlFor={id('blurb')}>Short line about it</label>
        <input id={id('blurb')} name="blurb" className="input" maxLength={80} defaultValue={category?.blurb} />
      </div>
      <div className="field">
        <label htmlFor={id('art')}>Mascot</label>
        <select id={id('art')} name="art" className="select" defaultValue={category?.art ?? 'wink'}>
          {ART_NAMES.map((art) => <option key={art}>{art}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor={id('tone')}>Background</label>
        <select id={id('tone')} name="tone" className="select" defaultValue={category?.tone ?? 'pink'}>
          {TONES.map((tone) => <option key={tone}>{tone}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor={id('sortOrder')}>Order</label>
        <input id={id('sortOrder')} name="sortOrder" className="input" inputMode="numeric" defaultValue={order} />
      </div>
    </div>
  )
}

export default async function CategoriesPage() {
  await requireAdmin()
  const categories = await listCategories()
  const next = categories.reduce((most, c) => Math.max(most, c.sortOrder), 0) + 10

  return (
    <>
      <div className="page-head"><h1>Categories</h1></div>
      <div className="stack">
        {categories.map((category) => (
          <section className="card stack" key={category._id} aria-label={category.name}>
            <details>
              <summary>
                {category.name}
                {category.archived && <>&nbsp;<span className="tag tag-alert">Archived</span></>}
              </summary>
              <ActionForm
                className="stack" primary submit="Save category"
                action={saveCategory.bind(null, category._id)}
              >
                <CategoryFields category={category} prefix={category._id} order={category.sortOrder} />
              </ActionForm>
            </details>
            <ActionForm
              submit={category.archived ? `Restore ${category.name}` : `Archive ${category.name}`}
              confirm={category.archived
                ? undefined
                : `Archive ${category.name}? It and all its products leave the menu. You can restore it later.`}
              action={changeCategoryArchived.bind(null, category._id, !category.archived)}
            />
          </section>
        ))}
        <section className="card stack" aria-labelledby="new-category">
          <h2 id="new-category">Add a category</h2>
          <ActionForm
            key={categories.length} className="stack" primary submit="Add category"
            action={saveCategory.bind(null, null)}
          >
            <CategoryFields prefix="new" order={next} />
          </ActionForm>
        </section>
      </div>
    </>
  )
}
