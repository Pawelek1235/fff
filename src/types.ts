export type Role = 'teacher' | 'student'
export type SessionFilter = 'all' | 'today' | 'tomorrow'

export interface UserAccount {
  id: string
  role: Role
  login: string
  password: string
  displayName: string
}

export interface SessionParticipant {
  studentId: string
  studentName: string
  present: boolean
  updatedAt: string | null
}

export interface CourseSession {
  id: string
  courseName: string
  groupName: string
  room: string
  startsAt: string
  endsAt: string
  joinToken: string
  notes: string
  participants: SessionParticipant[]
}

export interface AuthSession {
  id: string
  role: Role
  login: string
  displayName: string
}
