// =============================================================================
// RetinaSight — Dashboard Mock Data & Database State Simulator
// =============================================================================

export interface Patient {
  id: string
  patientCode: string
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY'
  phone: string
  email: string
  address: string
  createdAt: string
  lastScreeningDate?: string
  latestDRStatus?: string
}

export interface Screening {
  id: string
  patientId: string
  patientCode: string
  patientName: string
  date: string
  predictedClass: 0 | 1 | 2 | 3 | 4 // No DR, Mild, Moderate, Severe, Proliferative
  confidence: number
  status: 'PENDING' | 'REVIEWED'
  reviewedBy?: string
  reviewedAt?: string
  clinicalNotes?: string
  rawImage: string
  gradcamImage?: string
}

export interface Staff {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'HOSPITAL_ADMIN' | 'DOCTOR' | 'LAB_ASSISTANT'
  status: 'ACTIVE' | 'INACTIVE' | 'INVITED'
  createdAt: string
}

export interface AuditLog {
  id: string
  actorName: string
  action: string
  resource: string
  createdAt: string
}
export interface Organization {
  id: string
  name: string
  type: 'HOSPITAL' | 'CLINIC'
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  city: string
  country: string
  createdAt: string
}

// In-Memory Database State
let patientsList: Patient[] = [
  {
    id: 'p1',
    patientCode: 'PAT-9402',
    firstName: 'Arthur',
    lastName: 'Pendelton',
    dateOfBirth: '1954-04-12',
    gender: 'MALE',
    phone: '555-019-2834',
    email: 'arthur.p@domain.com',
    address: '142 Elm St, Metro City',
    createdAt: '2026-01-10T08:00:00Z',
    lastScreeningDate: '2026-07-02T10:30:00Z',
    latestDRStatus: 'Moderate DR'
  },
  {
    id: 'p2',
    patientCode: 'PAT-8391',
    firstName: 'Maria',
    lastName: 'Gonzalez',
    dateOfBirth: '1968-11-23',
    gender: 'FEMALE',
    phone: '555-014-9844',
    email: 'maria.g@webmail.org',
    address: '89 Maple Ave, Riverside',
    createdAt: '2026-02-15T09:12:00Z',
    lastScreeningDate: '2026-07-11T14:15:00Z',
    latestDRStatus: 'No DR'
  },
  {
    id: 'p3',
    patientCode: 'PAT-4720',
    firstName: 'Robert',
    lastName: 'Chen',
    dateOfBirth: '1961-07-08',
    gender: 'MALE',
    phone: '555-018-3829',
    email: 'r.chen@clinical.com',
    address: '23 Pine Way, Oakridge',
    createdAt: '2026-03-20T11:45:00Z',
    lastScreeningDate: '2026-06-25T08:30:00Z',
    latestDRStatus: 'Severe DR'
  },
  {
    id: 'p4',
    patientCode: 'PAT-1083',
    firstName: 'Elena',
    lastName: 'Rostova',
    dateOfBirth: '1975-09-02',
    gender: 'FEMALE',
    phone: '555-017-4820',
    email: 'elena.rost@hospital.net',
    address: '77 Birch Ln, Northwood',
    createdAt: '2026-04-05T14:20:00Z',
    lastScreeningDate: '2026-07-13T09:00:00Z',
    latestDRStatus: 'Mild DR'
  },
  {
    id: 'p5',
    patientCode: 'PAT-5531',
    firstName: 'Marcus',
    lastName: 'Vance',
    dateOfBirth: '1949-01-30',
    gender: 'MALE',
    phone: '555-012-7489',
    email: 'marcus.vance@net.org',
    address: '50 Walnut Dr, Westwood',
    createdAt: '2026-04-18T10:00:00Z',
    lastScreeningDate: '2026-07-14T11:20:00Z',
    latestDRStatus: 'Proliferative DR'
  },
  {
    id: 'p6',
    patientCode: 'PAT-3029',
    firstName: 'Linda',
    lastName: 'Kowalski',
    dateOfBirth: '1982-05-14',
    gender: 'FEMALE',
    phone: '555-013-8899',
    email: 'linda.k@care.com',
    address: '12 Cherry St, Heights',
    createdAt: '2026-05-22T08:30:00Z',
    lastScreeningDate: undefined,
    latestDRStatus: undefined
  }
]

let screeningsList: Screening[] = [
  {
    id: 'scr-101',
    patientId: 'p1',
    patientCode: 'PAT-9402',
    patientName: 'Arthur Pendelton',
    date: '2026-07-02T10:30:00Z',
    predictedClass: 2, // Moderate
    confidence: 0.968,
    status: 'PENDING',
    rawImage: 'fundus_p1_raw.png',
    gradcamImage: 'fundus_p1_cam.png',
    clinicalNotes: ''
  },
  {
    id: 'scr-102',
    patientId: 'p2',
    patientCode: 'PAT-8391',
    patientName: 'Maria Gonzalez',
    date: '2026-07-11T14:15:00Z',
    predictedClass: 0, // No DR
    confidence: 0.992,
    status: 'REVIEWED',
    reviewedBy: 'Dr. Sarah Jenkins',
    reviewedAt: '2026-07-11T15:00:00Z',
    clinicalNotes: 'Healthy retina, no diabetic retinopathy lesions visible. Recommend annual rescreening.',
    rawImage: 'fundus_p2_raw.png',
    gradcamImage: 'fundus_p2_cam.png'
  },
  {
    id: 'scr-103',
    patientId: 'p3',
    patientCode: 'PAT-4720',
    patientName: 'Robert Chen',
    date: '2026-06-25T08:30:00Z',
    predictedClass: 3, // Severe
    confidence: 0.945,
    status: 'REVIEWED',
    reviewedBy: 'Dr. Sarah Jenkins',
    reviewedAt: '2026-06-25T11:00:00Z',
    clinicalNotes: 'Multiple blot hemorrhages and cotton wool spots. Referred to retinal specialist immediately.',
    rawImage: 'fundus_p3_raw.png',
    gradcamImage: 'fundus_p3_cam.png'
  },
  {
    id: 'scr-104',
    patientId: 'p4',
    patientCode: 'PAT-1083',
    patientName: 'Elena Rostova',
    date: '2026-07-13T09:00:00Z',
    predictedClass: 1, // Mild
    confidence: 0.887,
    status: 'PENDING',
    rawImage: 'fundus_p4_raw.png',
    gradcamImage: 'fundus_p4_cam.png',
    clinicalNotes: ''
  },
  {
    id: 'scr-105',
    patientId: 'p5',
    patientCode: 'PAT-5531',
    patientName: 'Marcus Vance',
    date: '2026-07-14T11:20:00Z',
    predictedClass: 4, // Proliferative
    confidence: 0.979,
    status: 'PENDING',
    rawImage: 'fundus_p5_raw.png',
    gradcamImage: 'fundus_p5_cam.png',
    clinicalNotes: ''
  }
]

let staffList: Staff[] = [
  {
    id: 'st-01',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'sarah.jenkins@metroeye.org',
    role: 'DOCTOR',
    status: 'ACTIVE',
    createdAt: '2026-01-05T08:00:00Z'
  },
  {
    id: 'st-02',
    firstName: 'Thomas',
    lastName: 'Alvarez',
    email: 'thomas.alvarez@metroeye.org',
    role: 'HOSPITAL_ADMIN',
    status: 'ACTIVE',
    createdAt: '2026-01-06T09:00:00Z'
  },
  {
    id: 'st-03',
    firstName: 'Jessica',
    lastName: 'Miller',
    email: 'jessica.m@metroeye.org',
    role: 'LAB_ASSISTANT',
    status: 'ACTIVE',
    createdAt: '2026-02-12T10:15:00Z'
  },
  {
    id: 'st-04',
    firstName: 'David',
    lastName: 'Vogel',
    email: 'david.v@metroeye.org',
    role: 'DOCTOR',
    status: 'INVITED',
    createdAt: '2026-07-12T11:00:00Z'
  }
]

let auditLogsList: AuditLog[] = [
  {
    id: 'aud-01',
    actorName: 'Dr. Sarah Jenkins',
    action: 'REVIEW_SUBMITTED',
    resource: 'Case scr-102 (Maria Gonzalez)',
    createdAt: '2026-07-11T15:00:00Z'
  },
  {
    id: 'aud-02',
    actorName: 'Thomas Alvarez (Admin)',
    action: 'USER_CREATED',
    resource: 'Staff David Vogel (Invited)',
    createdAt: '2026-07-12T11:00:00Z'
  },
  {
    id: 'aud-03',
    actorName: 'Jessica Miller (Tech)',
    action: 'IMAGE_UPLOADED',
    resource: 'Patient Case scr-104 (Elena Rostova)',
    createdAt: '2026-07-13T09:00:00Z'
  },
  {
    id: 'aud-04',
    actorName: 'Jessica Miller (Tech)',
    action: 'PREDICTION_GENERATED',
    resource: 'Patient Case scr-105 (Marcus Vance)',
    createdAt: '2026-07-14T11:20:00Z'
  }
]

let organizationsList: Organization[] = [
  {
    id: 'org-01',
    name: 'Metro Eye Hospital & Clinic',
    type: 'HOSPITAL',
    status: 'ACTIVE',
    city: 'Metro City',
    country: 'United States',
    createdAt: '2026-01-01T08:00:00Z'
  },
  {
    id: 'org-02',
    name: 'Riverside Ophthalmology Centre',
    type: 'CLINIC',
    status: 'ACTIVE',
    city: 'Riverside',
    country: 'United States',
    createdAt: '2026-02-14T09:30:00Z'
  },
  {
    id: 'org-03',
    name: 'Northwood Clinical Care',
    type: 'CLINIC',
    status: 'SUSPENDED',
    city: 'Northwood',
    country: 'United States',
    createdAt: '2026-03-20T10:15:00Z'
  }
]


// Simulation helper actions
export const dbSim = {
  getPatients: () => [...patientsList],
  
  getPatientById: (id: string) => patientsList.find((p) => p.id === id),
  
  addPatient: (p: Omit<Patient, 'id' | 'patientCode' | 'createdAt'>) => {
    const codeNum = Math.floor(1000 + Math.random() * 9000)
    const newPatient: Patient = {
      ...p,
      id: `p${Date.now()}`,
      patientCode: `PAT-${codeNum}`,
      createdAt: new Date().toISOString()
    }
    patientsList = [newPatient, ...patientsList]
    
    // Log audit
    dbSim.addAuditLog('Staff', 'PATIENT_CREATED', `${newPatient.firstName} ${newPatient.lastName} (${newPatient.patientCode})`)
    return newPatient
  },
  
  updatePatient: (id: string, updates: Partial<Patient>) => {
    patientsList = patientsList.map((p) => (p.id === id ? { ...p, ...updates } : p))
    const p = dbSim.getPatientById(id)
    if (p) {
      dbSim.addAuditLog('Staff', 'PATIENT_UPDATED', `${p.firstName} ${p.lastName} (${p.patientCode})`)
    }
  },

  getScreenings: () => [...screeningsList],
  
  getScreeningById: (id: string) => screeningsList.find((s) => s.id === id),
  
  getScreeningsForPatient: (patientId: string) => screeningsList.filter((s) => s.patientId === patientId),
  
  addScreening: (s: Omit<Screening, 'id' | 'date'>) => {
    const newScr: Screening = {
      ...s,
      id: `scr-${Math.floor(106 + Math.random() * 890)}`,
      date: new Date().toISOString()
    }
    screeningsList = [newScr, ...screeningsList]
    
    // Update patient latest status
    const statusMap = ['No DR', 'Mild DR', 'Moderate DR', 'Severe DR', 'Proliferative DR']
    dbSim.updatePatient(s.patientId, {
      lastScreeningDate: newScr.date,
      latestDRStatus: statusMap[s.predictedClass]
    })
    
    dbSim.addAuditLog('Staff', 'CASE_CREATED', `Screening ${newScr.id} for Patient ID ${s.patientId}`)
    dbSim.addAuditLog('AI Pipeline', 'PREDICTION_GENERATED', `AI Analysis generated for ${newScr.id}`)
    return newScr
  },
  
  reviewScreening: (id: string, doctorName: string, assessment: string) => {
    screeningsList = screeningsList.map((s) =>
      s.id === id
        ? {
            ...s,
            status: 'REVIEWED',
            reviewedBy: doctorName,
            reviewedAt: new Date().toISOString(),
            clinicalNotes: assessment
          }
        : s
    )
    dbSim.addAuditLog(doctorName, 'REVIEW_SUBMITTED', `Review submitted for case ${id}`)
  },

  getStaffList: () => [...staffList],
  
  inviteStaff: (firstName: string, lastName: string, email: string, role: Staff['role']) => {
    const newStaff: Staff = {
      id: `st-${Date.now()}`,
      firstName,
      lastName,
      email,
      role,
      status: 'INVITED',
      createdAt: new Date().toISOString()
    }
    staffList = [...staffList, newStaff]
    dbSim.addAuditLog('Thomas Alvarez (Admin)', 'USER_CREATED', `Invited ${firstName} ${lastName} as ${role}`)
    return newStaff
  },
  
  updateStaffRole: (id: string, role: Staff['role']) => {
    staffList = staffList.map((s) => (s.id === id ? { ...s, role } : s))
    const s = staffList.find((st) => st.id === id)
    if (s) {
      dbSim.addAuditLog('Thomas Alvarez (Admin)', 'USER_UPDATED', `Changed role of ${s.firstName} ${s.lastName} to ${role}`)
    }
  },

  updateStaffStatus: (id: string, status: Staff['status']) => {
    staffList = staffList.map((s) => (s.id === id ? { ...s, status } : s))
    const s = staffList.find((st) => st.id === id)
    if (s) {
      dbSim.addAuditLog('Thomas Alvarez (Admin)', 'USER_STATUS_CHANGED', `Changed status of ${s.firstName} ${s.lastName} to ${status}`)
    }
  },

  getAuditLogs: () => [...auditLogsList],
  
  addAuditLog: (actorName: string, action: string, resource: string) => {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}`,
      actorName,
      action,
      resource,
      createdAt: new Date().toISOString()
    }
    auditLogsList = [newLog, ...auditLogsList]
  },

  getOrganizations: () => [...organizationsList],

  addOrganization: (name: string, type: 'HOSPITAL' | 'CLINIC', city: string, country: string) => {
    const newOrg: Organization = {
      id: `org-${Date.now()}`,
      name,
      type,
      status: 'ACTIVE',
      city,
      country,
      createdAt: new Date().toISOString()
    }
    organizationsList = [newOrg, ...organizationsList]
    dbSim.addAuditLog('Platform Super Admin', 'ORGANIZATION_CREATED', `Created organization ${name}`)
    return newOrg
  },

  updateOrganizationStatus: (id: string, status: Organization['status']) => {
    organizationsList = organizationsList.map((o) => (o.id === id ? { ...o, status } : o))
    const o = organizationsList.find((org) => org.id === id)
    if (o) {
      dbSim.addAuditLog('Platform Super Admin', 'ORGANIZATION_STATUS_CHANGED', `Changed status of ${o.name} to ${status}`)
    }
  }
}
