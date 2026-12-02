export type ProjectStatus = 'LIVE' | 'DEV' | 'INTERNAL' | 'ARCHIVED'
export type ServiceStatus = 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'MAINTENANCE'

export interface Project {
  id: string
  title: string
  shortDescription: string
  description: string
  techStack: string[]
  status: ProjectStatus
  liveUrl?: string
  githubUrl?: string
  architecture?: string[]
  features?: string[]
  year: number
  /** ISO date the case study went live on this site (first commit of the entry). */
  datePublished: string
  /** ISO date the case study copy last changed in a way worth telling Google about. */
  dateModified: string
}

export interface AppService {
  id: string
  name: string
  description: string
  route: string
  externalUrl?: string
  status: ServiceStatus
  version: string
  tags: string[]
}
