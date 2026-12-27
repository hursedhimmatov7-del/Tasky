'use client'

import { redirect, useParams } from 'next/navigation'

const Workspace = () => {
  const { slug } = useParams<{ slug: string }>()
  redirect('/w/' + slug + '/projects')
}

export default Workspace
