'use client'

import { redirect } from 'next/navigation'
import { useProject } from '@/utils/context'

const Project = () => {
  const { slug, project } = useProject()
  redirect('/w/' + slug + '/p/' + project.id + '/board')
}

export default Project
