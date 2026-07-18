// Real API helper library for RetinaSight Auth & Onboarding Flow
const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

// Helper for standard headers with Authorization
function getHeaders() {
  const token = localStorage.getItem('retinasight_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export interface LoginResponse {
  success: boolean
  message: string
  data?: {
    token?: string
    accessToken?: string
    user: {
      id: string
      firstName: string
      lastName: string
      email: string
      role: 'DOCTOR' | 'LAB_ASSISTANT' | 'HOSPITAL_ADMIN' | 'SUPER_ADMIN'
      organizationId?: string
      status: string
      organizationStatus: string | null
      organizationType?: 'HOSPITAL' | 'CLINIC' | null
    }
  }
}

export interface OrgRegistrationData {
  admin: {
    firstName: string
    lastName: string
    email: string
    password: string // Matches the backend validator field name "password"
  }
  organization: {
    name: string
    type: 'HOSPITAL' | 'CLINIC'
    phone: string
    address: string
    city: string
    state: string
    licenseNumber?: string
  }
}

export interface InvitationData {
  organizationName: string
  email: string
  role: 'DOCTOR' | 'LAB_ASSISTANT'
}

export const api = {
  /**
   * Log in user
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Authentication failed')
    }
    if (result.success && result.data) {
      const token = result.data.accessToken || result.data.token;
      if (token) {
        localStorage.setItem('retinasight_token', token)
      }
      localStorage.setItem('retinasight_role', result.data.user.role)
      localStorage.setItem('retinasight_original_role', result.data.user.role)
      localStorage.setItem(
        'retinasight_name',
        `${result.data.user.firstName} ${result.data.user.lastName}`
      )
      if (result.data.user.organizationType) {
        localStorage.setItem('retinasight_org_type', result.data.user.organizationType)
      } else {
        localStorage.removeItem('retinasight_org_type')
      }
    }
    return result
  },

  /**
   * Register a new organization and admin user
   */
  async registerOrganization(data: OrgRegistrationData): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/auth/register-org`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Registration failed')
    }
    return result
  },

  /**
   * Validate invitation token
   */
  async validateInvitation(token: string): Promise<{ success: boolean; data: InvitationData }> {
    const response = await fetch(`${API_BASE}/invitations/validate/${token}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Invitation is invalid or expired')
    }
    return result
  },

  /**
   * Create a new organization directly (SUPER_ADMIN only)
   */
  async createOrganization(data: { name: string; type: 'HOSPITAL' | 'CLINIC'; city?: string; country?: string }): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to create organization')
    }
    return result
  },

  /**
   * Accept invitation & register user account
   */
  async acceptInvitation(
    token: string,
    userData: { firstName: string; lastName: string; passwordHash: string }
  ): Promise<LoginResponse> {
    // Note: The backend expects password: string inside acceptInvitationSchema, so we map passwordHash as password
    const response = await fetch(`${API_BASE}/invitations/accept/${token}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: userData.passwordHash,
      }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to accept invitation')
    }
    if (result.success && result.data) {
      const token = result.data.accessToken || result.data.token;
      if (token) {
        localStorage.setItem('retinasight_token', token)
      }
      localStorage.setItem('retinasight_role', result.data.user.role)
      localStorage.setItem('retinasight_original_role', result.data.user.role)
      localStorage.setItem(
        'retinasight_name',
        `${result.data.user.firstName} ${result.data.user.lastName}`
      )
      if (result.data.user.organizationType) {
        localStorage.setItem('retinasight_org_type', result.data.user.organizationType)
      } else {
        localStorage.removeItem('retinasight_org_type')
      }
    }
    return result
  },

  /**
   * Get current user profile and verification status
   */
  async getMe(): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Not authenticated')
    }
    if (result.success && result.data) {
      localStorage.setItem('retinasight_role', result.data.user.role)
      localStorage.setItem('retinasight_original_role', result.data.user.role)
      localStorage.setItem(
        'retinasight_name',
        `${result.data.user.firstName} ${result.data.user.lastName}`
      )
      if (result.data.user.organizationType) {
        localStorage.setItem('retinasight_org_type', result.data.user.organizationType)
      } else {
        localStorage.removeItem('retinasight_org_type')
      }
    }
    return result
  },

  /**
   * List organizations (SUPER_ADMIN only)
   */
  async getOrganizations(params?: { search?: string; type?: string; status?: string }): Promise<any> {
    const query = new URLSearchParams()
    if (params?.search) query.append('search', params.search)
    if (params?.type) query.append('type', params.type)
    if (params?.status) query.append('status', params.status)

    const response = await fetch(`${API_BASE}/organizations?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve organizations')
    }
    return result
  },

  /**
   * Update organization status (SUPER_ADMIN only)
   */
  async updateOrganizationStatus(organizationId: string, status: string): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to update organization status')
    }
    return result
  },

  /**
   * Fetch single organization details
   */
  async getOrganization(organizationId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve organization details')
    }
    return result
  },

  /**
   * Update organization details
   */
  async updateOrganization(organizationId: string, data: {
    name?: string
    type?: string
    address?: string | null
    city?: string | null
    state?: string | null
    country?: string | null
    postalCode?: string | null
    phone?: string | null
    email?: string | null
  }): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to update organization profile')
    }
    return result
  },

  /**
   * Fetch staff members (HOSPITAL_ADMIN only)
   */
  async getStaff(params?: { search?: string; role?: string }): Promise<any> {
    const query = new URLSearchParams()
    if (params?.search) query.append('search', params.search)
    if (params?.role) query.append('role', params.role)

    const response = await fetch(`${API_BASE}/staff?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve staff members')
    }
    return result
  },

  /**
   * Invite a new staff member (HOSPITAL_ADMIN only)
   */
  async inviteStaff(email: string, role: 'DOCTOR' | 'LAB_ASSISTANT'): Promise<any> {
    const response = await fetch(`${API_BASE}/invitations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, role }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to create staff invitation')
    }
    return result
  },

  /**
   * Update staff member account status (HOSPITAL_ADMIN only)
   */
  async updateStaffStatus(userId: string, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<any> {
    const response = await fetch(`${API_BASE}/staff/${userId}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to update staff status')
    }
    return result
  },

  async resetStaffPassword(userId: string, newPassword: string): Promise<any> {
    const response = await fetch(`${API_BASE}/staff/${userId}/reset-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ newPassword }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to reset staff password')
    }
    return result
  },

  /**
   * Fetch patient list (DOCTOR, LAB_ASSISTANT, HOSPITAL_ADMIN only)
   */
  async getPatients(params?: { search?: string; page?: number; limit?: number }): Promise<any> {
    const query = new URLSearchParams()
    if (params?.search) query.append('search', params.search)
    if (params?.page) query.append('page', params.page.toString())
    if (params?.limit) query.append('limit', params.limit.toString())

    const response = await fetch(`${API_BASE}/patients?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve patients')
    }
    return result
  },

  /**
   * Fetch single patient details
   */
  async getPatient(id: string): Promise<any> {
    const response = await fetch(`${API_BASE}/patients/${id}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve patient details')
    }
    return result
  },

  /**
   * Create a new patient
   */
  async createPatient(data: {
    firstName: string
    lastName: string
    dateOfBirth?: string | null
    gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null
    phone?: string | null
    email?: string | null
    address?: string | null
  }): Promise<any> {
    const response = await fetch(`${API_BASE}/patients`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to create patient')
    }
    return result
  },

  /**
   * Update patient details
   */
  async updatePatient(id: string, data: any): Promise<any> {
    const response = await fetch(`${API_BASE}/patients/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to update patient details')
    }
    return result
  },

  /**
   * Fetch clinical cases/screenings
   */
  async getCases(params?: { search?: string; status?: string; patientId?: string; page?: number; limit?: number }): Promise<any> {
    const query = new URLSearchParams()
    if (params?.search) query.append('search', params.search)
    if (params?.status) query.append('status', params.status)
    if (params?.patientId) query.append('patientId', params.patientId)
    if (params?.page) query.append('page', params.page.toString())
    if (params?.limit) query.append('limit', params.limit.toString())

    const response = await fetch(`${API_BASE}/cases?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve cases')
    }
    return result
  },

  /**
   * Fetch single case details
   */
  async getCase(id: string): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${id}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve case details')
    }
    return result
  },

  async createCase(data: { patientId: string; notes?: string; clinicalReason?: string; assignedDoctorId?: string }): Promise<any> {
    const response = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to create case')
    }
    return result
  },

  async deleteCase(caseId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${caseId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to delete case')
    }
    return result
  },

  /**
   * Upload image file for a case
   */
  async uploadCaseImage(caseId: string, imageFile: File): Promise<any> {
    const formData = new FormData()
    formData.append('image', imageFile)
    const token = localStorage.getItem('retinasight_token')
    const headers: Record<string, string> = {}
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    const response = await fetch(`${API_BASE}/cases/${caseId}/image`, {
      method: 'POST',
      headers,
      body: formData,
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to upload case image')
    }
    return result
  },

  /**
   * Trigger machine learning prediction analysis
   */
  async triggerPrediction(caseId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${caseId}/predict`, {
      method: 'POST',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to analyze retinal image')
    }
    return result
  },

  /**
   * Submit doctor clinical review diagnosis
   */
  async submitReview(caseId: string, data: { doctorDiagnosis: string; agreementWithAI: boolean; notes?: string }): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${caseId}/review`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to submit clinical review')
    }
    return result
  },

  /**
   * Complete clinical workflow for a case
   */
  async completeCase(caseId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${caseId}/complete`, {
      method: 'POST',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to complete case workflow')
    }
    return result
  },

  /**
   * Retrieve prediction and doctor review for a case
   */
  async getCaseReview(caseId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/cases/${caseId}/review`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve case review details')
    }
    return result
  },

  /**
   * Securely retrieve the binary medical image as an Object URL
   */
  async getCaseImageUrl(caseId: string, type: 'RAW' | 'PREPROCESSED' | 'GRADCAM'): Promise<string> {
    const token = localStorage.getItem('retinasight_token')
    const headers: Record<string, string> = {}
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    const response = await fetch(`${API_BASE}/cases/${caseId}/image?type=${type}`, {
      method: 'GET',
      headers,
    })
    if (!response.ok) {
      throw new Error('Failed to retrieve case image')
    }
    const blob = await response.blob()
    return URL.createObjectURL(blob)
  },

  /**
   * Fetch system audit logs (SUPER_ADMIN only)
   */
  async getAuditLogs(params?: { search?: string; page: number; limit: number }): Promise<any> {
    const query = new URLSearchParams()
    if (params?.search) query.append('search', params.search)
    if (params?.page) query.append('page', String(params.page))
    if (params?.limit) query.append('limit', String(params.limit))

    const response = await fetch(`${API_BASE}/audit-logs?${query.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to retrieve system audit logs')
    }
    return result
  },

  /**
   * List HOSPITAL_ADMIN users for a specific organization (SUPER_ADMIN only)
   */
  async getOrgAdmins(organizationId: string): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}/admins?page=1&limit=50`, {
      method: 'GET',
      headers: getHeaders(),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to fetch organization admins')
    }
    return result
  },

  /**
   * Create a HOSPITAL_ADMIN account for an organization (SUPER_ADMIN only)
   */
  async createOrgAdmin(organizationId: string, data: {
    firstName: string
    lastName: string
    email: string
    password: string
  }): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}/admins`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to create hospital admin')
    }
    return result
  },

  /**
   * Update HOSPITAL_ADMIN status (SUPER_ADMIN only)
   */
  async updateOrgAdminStatus(organizationId: string, userId: string, status: string): Promise<any> {
    const response = await fetch(`${API_BASE}/organizations/${organizationId}/admins/${userId}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(result.message || 'Failed to update admin status')
    }
    return result
  },
}
