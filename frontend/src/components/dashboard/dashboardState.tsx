import React, { createContext, useContext, useState } from 'react';

export type UserRole = 'Clinical User' | 'Hospital Admin' | 'Super Admin';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  doctor: string;
  lastScreeningDate: string;
  status: string;
}

export interface Screening {
  id: string;
  patientId: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  eye: 'Left' | 'Right';
  prediction: 'No DR' | 'Mild' | 'Moderate' | 'Severe' | 'Proliferative';
  confidence: number;
  date: string;
  status: 'Completed' | 'Pending Review' | 'Rejected';
  doctorNotes: string;
  findings: string[];
  lesions: string[];
  suggestedAction: string;
  aiNotes: string;
  imageSrc?: string;
  gradCamSrc?: string;
  probabilityScores: {
    'No DR': number;
    'Mild': number;
    'Moderate': number;
    'Severe': number;
    'Proliferative': number;
  };
}

export interface Hospital {
  id: string;
  name: string;
  adminName: string;
  adminEmail: string;
  location: string;
  screeningsCount: number;
  status: 'Active' | 'Inactive';
  licenseExpiry: string;
}

export interface AIModel {
  id: string;
  version: string;
  name: string;
  accuracy: number;
  auc: number;
  status: 'Active' | 'Inactive' | 'Backup';
  releaseDate: string;
  parameters: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  category: 'Auth' | 'Prediction' | 'Error' | 'Audit';
  message: string;
  user: string;
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: 'Clinical User' | 'Hospital Admin';
  status: 'Active' | 'Inactive';
  lastActive: string;
}

interface DashboardContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: {
    name: string;
    email: string;
    hospital: string;
    avatar: string;
  };
  patients: Patient[];
  screenings: Screening[];
  hospitals: Hospital[];
  models: AIModel[];
  systemLogs: SystemLog[];
  users: DashboardUser[];
  addScreening: (screening: Omit<Screening, 'id' | 'date'>) => string;
  updateScreeningStatus: (id: string, status: 'Completed' | 'Pending Review' | 'Rejected', notes?: string) => void;
  addPatient: (patient: Patient) => void;
  addHospital: (hospital: Omit<Hospital, 'id' | 'screeningsCount'>) => void;
  toggleHospitalStatus: (id: string) => void;
  deleteHospital: (id: string) => void;
  uploadModel: (model: Omit<AIModel, 'id' | 'status' | 'releaseDate'>) => void;
  rollbackModel: (id: string) => void;
  addUser: (user: Omit<DashboardUser, 'id' | 'lastActive' | 'status'>) => void;
  editUser: (id: string, updated: Partial<DashboardUser>) => void;
  removeUser: (id: string) => void;
  addSystemLog: (category: SystemLog['category'], message: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('Clinical User');
  
  const currentUser = {
    name: 'Dr. Evelyn Carter',
    email: 'evelyn.carter@stjudes.org',
    hospital: 'St. Jude Research Hospital',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100',
  };

  // --- INITIAL MOCK DATA ---
  const [patients, setPatients] = useState<Patient[]>([
    { id: 'RS-4012', name: 'Sarah Jenkins', age: 48, gender: 'Female', doctor: 'Dr. Evelyn Carter', lastScreeningDate: '2026-07-12', status: 'Requires Treatment' },
    { id: 'RS-8902', name: 'Robert Chen', age: 62, gender: 'Male', doctor: 'Dr. Evelyn Carter', lastScreeningDate: '2026-07-11', status: 'Healthy' },
    { id: 'RS-3312', name: 'Elena Rostova', age: 55, gender: 'Female', doctor: 'Dr. James Wilson', lastScreeningDate: '2026-07-10', status: 'Monitoring' },
    { id: 'RS-5671', name: 'Marcus Vance', age: 39, gender: 'Male', doctor: 'Dr. Evelyn Carter', lastScreeningDate: '2026-07-09', status: 'Monitoring' },
    { id: 'RS-1092', name: 'David Kim', age: 67, gender: 'Male', doctor: 'Dr. Sarah Patel', lastScreeningDate: '2026-07-08', status: 'Urgent Care' },
  ]);

  const [screenings, setScreenings] = useState<Screening[]>([
    {
      id: 'SCR-2041',
      patientId: 'RS-4012',
      patientName: 'Sarah Jenkins',
      age: 48,
      gender: 'Female',
      eye: 'Right',
      prediction: 'Severe',
      confidence: 94.2,
      date: '2026-07-12',
      status: 'Completed',
      doctorNotes: 'Patient complains of blurry vision in the right eye. Heavy presence of exudates.',
      findings: ['Severe intraretinal microvascular abnormalities (IRMA)', 'Multiple blot hemorrhages', 'Widespread hard exudates'],
      lesions: ['Hard Exudates', 'Microaneurysms', 'Neovascularization'],
      suggestedAction: 'Immediate referral to a vitreoretinal specialist for laser photocoagulation evaluation.',
      aiNotes: 'The AI model detected high density vascular abnormalities. Risk profile is high.',
      probabilityScores: {
        'No DR': 0.8,
        'Mild': 2.1,
        'Moderate': 5.4,
        'Severe': 94.2,
        'Proliferative': 4.3
      }
    },
    {
      id: 'SCR-2039',
      patientId: 'RS-8902',
      patientName: 'Robert Chen',
      age: 62,
      gender: 'Male',
      eye: 'Left',
      prediction: 'No DR',
      confidence: 98.7,
      date: '2026-07-11',
      status: 'Completed',
      doctorNotes: 'Routine screening. Fundus appearance normal.',
      findings: ['No apparent macular edema', 'Vessel caliber is within normal limits'],
      lesions: [],
      suggestedAction: 'Reschedule routine AI fundus checkup in 12 months.',
      aiNotes: 'Vascular structures are well-defined. Zero anomalous lesions detected.',
      probabilityScores: {
        'No DR': 98.7,
        'Mild': 0.8,
        'Moderate': 0.3,
        'Severe': 0.1,
        'Proliferative': 0.1
      }
    },
    {
      id: 'SCR-2035',
      patientId: 'RS-3312',
      patientName: 'Elena Rostova',
      age: 55,
      gender: 'Female',
      eye: 'Right',
      prediction: 'Moderate',
      confidence: 88.5,
      date: '2026-07-10',
      status: 'Completed',
      doctorNotes: 'Some microaneurysms near macula. Follow up in 6 months.',
      findings: ['Cotton wool spots detected', 'Scattered microaneurysms'],
      lesions: ['Microaneurysms', 'Cotton Wool Spots'],
      suggestedAction: 'Closer glycemic controls. Perform repeat fundus imaging in 6 months.',
      aiNotes: 'Borderline severity score. Monitor macular thickening closely.',
      probabilityScores: {
        'No DR': 2.5,
        'Mild': 8.3,
        'Moderate': 88.5,
        'Severe': 0.6,
        'Proliferative': 0.1
      }
    },
    {
      id: 'SCR-2022',
      patientId: 'RS-5671',
      patientName: 'Marcus Vance',
      age: 39,
      gender: 'Male',
      eye: 'Left',
      prediction: 'Mild',
      confidence: 76.4,
      date: '2026-07-09',
      status: 'Completed',
      doctorNotes: 'Minor vascular dotting. Maintain regular physician follow-ups.',
      findings: ['Few microaneurysms (< 5)'],
      lesions: ['Microaneurysms'],
      suggestedAction: 'Maintain current HbA1c target. Annual screening.',
      aiNotes: 'Low density lesions. High confidence of early-stage check.',
      probabilityScores: {
        'No DR': 20.2,
        'Mild': 76.4,
        'Moderate': 3.1,
        'Severe': 0.2,
        'Proliferative': 0.1
      }
    },
    {
      id: 'SCR-2011',
      patientId: 'RS-1092',
      patientName: 'David Kim',
      age: 67,
      gender: 'Male',
      eye: 'Right',
      prediction: 'Proliferative',
      confidence: 95.1,
      date: '2026-07-08',
      status: 'Completed',
      doctorNotes: 'Extensive neovascularization seen. Emergency clinical consultation booked.',
      findings: ['Preretinal hemorrhage', 'Neovascularization of the disc (NVD)', 'Fibrous proliferations'],
      lesions: ['Neovascularization', 'Vitreous Hemorrhage'],
      suggestedAction: 'High risk of retinal detachment or severe vision loss. Laser surgery or anti-VEGF injection.',
      aiNotes: 'Proliferation of leaky capillaries. High probability of bleeding.',
      probabilityScores: {
        'No DR': 0.2,
        'Mild': 0.4,
        'Moderate': 1.2,
        'Severe': 3.1,
        'Proliferative': 95.1
      }
    }
  ]);

  const [hospitals, setHospitals] = useState<Hospital[]>([
    { id: 'H-101', name: 'St. Jude Research Hospital', adminName: 'Sarah Connor', adminEmail: 's.connor@stjudes.org', location: 'Memphis, TN', screeningsCount: 1450, status: 'Active', licenseExpiry: '2027-12-31' },
    { id: 'H-102', name: 'Mayo Clinic Center', adminName: 'Bruce Banner', adminEmail: 'b.banner@mayoclinic.org', location: 'Rochester, MN', screeningsCount: 2840, status: 'Active', licenseExpiry: '2027-06-30' },
    { id: 'H-103', name: 'Johns Hopkins Medicine', adminName: 'Tony Stark', adminEmail: 't.stark@johnshopkins.edu', location: 'Baltimore, MD', screeningsCount: 3105, status: 'Active', licenseExpiry: '2028-01-15' },
    { id: 'H-104', name: 'Vanderbilt Eye Clinic', adminName: 'Stephen Strange', adminEmail: 's.strange@vanderbilt.edu', location: 'Nashville, TN', screeningsCount: 920, status: 'Inactive', licenseExpiry: '2026-05-01' },
  ]);

  const [models, setModels] = useState<AIModel[]>([
    { id: 'M-301', version: 'v2.4.1', name: 'RetinaVision DeepDR', accuracy: 98.4, auc: 0.992, status: 'Active', releaseDate: '2026-06-01', parameters: '142M Parameters (DenseNet-201 Backed)' },
    { id: 'M-302', version: 'v2.3.0', name: 'RetinaVision EarlyDR', accuracy: 96.8, auc: 0.981, status: 'Backup', releaseDate: '2026-01-15', parameters: '120M Parameters (ResNet-101 Backed)' },
    { id: 'M-303', version: 'v2.2.0', name: 'RetinaVision Alpha', accuracy: 95.2, auc: 0.970, status: 'Inactive', releaseDate: '2025-09-10', parameters: '90M Parameters' },
  ]);

  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([
    { id: 'L-001', timestamp: '2026-07-13 14:28:10', category: 'Prediction', message: 'AI Screening performed successfully for Patient RS-4012 (Severe NPDR, 94.2% Conf)', user: 'Dr. Evelyn Carter' },
    { id: 'L-002', timestamp: '2026-07-13 14:15:22', category: 'Auth', message: 'User dr.carter logged in from IP 192.168.1.45', user: 'Dr. Evelyn Carter' },
    { id: 'L-003', timestamp: '2026-07-13 13:40:05', category: 'Audit', message: 'Hospital Admin Sarah Connor updated Clinic Settings', user: 'Sarah Connor' },
    { id: 'L-004', timestamp: '2026-07-13 11:12:14', category: 'Error', message: 'API Gateway Timeout connecting to secondary backup storage server', user: 'System' },
    { id: 'L-005', timestamp: '2026-07-13 09:04:12', category: 'Audit', message: 'Super Admin uploaded new AI model v2.4.1 weights', user: 'Super Admin' },
  ]);

  const [users, setUsers] = useState<DashboardUser[]>([
    { id: 'U-001', name: 'Dr. Evelyn Carter', email: 'evelyn.carter@stjudes.org', role: 'Clinical User', status: 'Active', lastActive: 'Just now' },
    { id: 'U-002', name: 'Dr. James Wilson', email: 'j.wilson@stjudes.org', role: 'Clinical User', status: 'Active', lastActive: '2 hours ago' },
    { id: 'U-003', name: 'Dr. Sarah Patel', email: 's.patel@stjudes.org', role: 'Clinical User', status: 'Active', lastActive: 'Yesterday' },
    { id: 'U-004', name: 'Sarah Connor', email: 's.connor@stjudes.org', role: 'Hospital Admin', status: 'Active', lastActive: '10 mins ago' },
    { id: 'U-005', name: 'Dr. Robert House', email: 'r.house@stjudes.org', role: 'Clinical User', status: 'Inactive', lastActive: '2 weeks ago' },
  ]);

  // --- ACTIONS ---

  const addSystemLog = (category: SystemLog['category'], message: string) => {
    const newLog: SystemLog = {
      id: `L-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      category,
      message,
      user: role === 'Super Admin' ? 'Super Admin' : currentUser.name
    };
    setSystemLogs(prev => [newLog, ...prev]);
  };

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    addSystemLog('Audit', `Session role context switched to ${newRole}`);
  };

  const addScreening = (screening: Omit<Screening, 'id' | 'date'>) => {
    const newId = `SCR-${Math.floor(2000 + Math.random() * 8000)}`;
    const today = new Date().toISOString().slice(0, 10);
    const newScr: Screening = {
      ...screening,
      id: newId,
      date: today
    };
    setScreenings(prev => [newScr, ...prev]);
    
    // Check if patient exists, if not, create patient
    const patientExists = patients.some(p => p.id === screening.patientId);
    if (!patientExists) {
      const newPat: Patient = {
        id: screening.patientId,
        name: screening.patientName,
        age: screening.age,
        gender: screening.gender,
        doctor: currentUser.name,
        lastScreeningDate: today,
        status: screening.prediction === 'No DR' ? 'Healthy' : screening.prediction === 'Severe' || screening.prediction === 'Proliferative' ? 'Requires Treatment' : 'Monitoring'
      };
      setPatients(prev => [newPat, ...prev]);
    } else {
      setPatients(prev => prev.map(p => {
        if (p.id === screening.patientId) {
          return {
            ...p,
            lastScreeningDate: today,
            status: screening.prediction === 'No DR' ? 'Healthy' : screening.prediction === 'Severe' || screening.prediction === 'Proliferative' ? 'Requires Treatment' : 'Monitoring'
          };
        }
        return p;
      }));
    }

    addSystemLog('Prediction', `Retinal screening completed: ${screening.patientName} (${screening.prediction}, ${screening.confidence}% Conf)`);
    return newId;
  };

  const updateScreeningStatus = (id: string, status: 'Completed' | 'Pending Review' | 'Rejected', notes?: string) => {
    setScreenings(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          status,
          doctorNotes: notes !== undefined ? notes : s.doctorNotes
        };
      }
      return s;
    }));
    addSystemLog('Audit', `Screening ${id} status updated to ${status}`);
  };

  const addPatient = (patient: Patient) => {
    setPatients(prev => [patient, ...prev]);
    addSystemLog('Audit', `New patient registered: ${patient.name} (${patient.id})`);
  };

  const addHospital = (hospital: Omit<Hospital, 'id' | 'screeningsCount'>) => {
    const newId = `H-${Math.floor(105 + Math.random() * 800)}`;
    const newHosp: Hospital = {
      ...hospital,
      id: newId,
      screeningsCount: 0
    };
    setHospitals(prev => [...prev, newHosp]);
    addSystemLog('Audit', `New hospital registered: ${hospital.name}`);
  };

  const toggleHospitalStatus = (id: string) => {
    setHospitals(prev => prev.map(h => {
      if (h.id === id) {
        const newStatus = h.status === 'Active' ? 'Inactive' : 'Active';
        addSystemLog('Audit', `Hospital ${h.name} status toggled to ${newStatus}`);
        return { ...h, status: newStatus };
      }
      return h;
    }));
  };

  const deleteHospital = (id: string) => {
    const hosp = hospitals.find(h => h.id === id);
    setHospitals(prev => prev.filter(h => h.id !== id));
    if (hosp) {
      addSystemLog('Audit', `Hospital deleted: ${hosp.name}`);
    }
  };

  const uploadModel = (model: Omit<AIModel, 'id' | 'status' | 'releaseDate'>) => {
    const newId = `M-${Math.floor(304 + Math.random() * 800)}`;
    const today = new Date().toISOString().slice(0, 10);
    // Deactivate previous models
    setModels(prev => {
      const updatedPrev = prev.map(m => ({ ...m, status: m.status === 'Active' ? 'Backup' as const : m.status }));
      const newModel: AIModel = {
        ...model,
        id: newId,
        status: 'Active',
        releaseDate: today
      };
      return [newModel, ...updatedPrev];
    });
    addSystemLog('Audit', `New AI Model version ${model.version} uploaded successfully`);
  };

  const rollbackModel = (id: string) => {
    setModels(prev => {
      let rolledBackVer = '';
      const updated = prev.map(m => {
        if (m.id === id) {
          rolledBackVer = m.version;
          return { ...m, status: 'Active' as const };
        }
        return { ...m, status: m.status === 'Active' ? 'Backup' as const : m.status };
      });
      if (rolledBackVer) {
        addSystemLog('Audit', `AI Model rolled back to version ${rolledBackVer}`);
      }
      return updated;
    });
  };

  const addUser = (user: Omit<DashboardUser, 'id' | 'lastActive' | 'status'>) => {
    const newId = `U-${Date.now().toString().slice(-3)}`;
    const newUser: DashboardUser = {
      ...user,
      id: newId,
      status: 'Active',
      lastActive: 'Never'
    };
    setUsers(prev => [...prev, newUser]);
    addSystemLog('Audit', `Clinic user created: ${user.name} (${user.role})`);
  };

  const editUser = (id: string, updated: Partial<DashboardUser>) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        return { ...u, ...updated };
      }
      return u;
    }));
    addSystemLog('Audit', `Clinic user ${id} updated details`);
  };

  const removeUser = (id: string) => {
    const user = users.find(u => u.id === id);
    setUsers(prev => prev.filter(u => u.id !== id));
    if (user) {
      addSystemLog('Audit', `Clinic user removed: ${user.name}`);
    }
  };

  return (
    <DashboardContext.Provider value={{
      role,
      setRole,
      currentUser,
      patients,
      screenings,
      hospitals,
      models,
      systemLogs,
      users,
      addScreening,
      updateScreeningStatus,
      addPatient,
      addHospital,
      toggleHospitalStatus,
      deleteHospital,
      uploadModel,
      rollbackModel,
      addUser,
      editUser,
      removeUser,
      addSystemLog
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
