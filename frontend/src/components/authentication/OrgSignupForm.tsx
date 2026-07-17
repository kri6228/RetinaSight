import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Building2, Phone, MapPin, CheckCircle2, ChevronRight, ChevronLeft, Loader2, Award, ClipboardCheck } from 'lucide-react'
import PasswordField from './PasswordField'
import { api } from '../../lib/api'

interface OrgSignupFormProps {
  onBack: () => void
}

export default function OrgSignupForm({ onBack }: OrgSignupFormProps) {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Form Fields State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [orgName, setOrgName] = useState('')
  const [orgType, setOrgType] = useState<'HOSPITAL' | 'CLINIC'>('HOSPITAL')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)

  // Touched and validation error states
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [passwordFocused, setPasswordFocused] = useState(false)

  // Password rules
  const ruleLength = password.length >= 8
  const ruleUpper = /[A-Z]/.test(password)
  const ruleLower = /[a-z]/.test(password)
  const ruleNumber = /[0-9]/.test(password)

  // Validation function
  const validateField = (name: string, value: any) => {
    let err = ''
    if (name === 'firstName' && !value) err = 'First name is required.'
    if (name === 'lastName' && !value) err = 'Last name is required.'
    if (name === 'email') {
      if (!value) {
        err = 'Email is required.'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        err = 'Specify a valid email address.'
      }
    }
    if (name === 'password') {
      if (!value) {
        err = 'Password is required.'
      } else if (!ruleLength || !ruleUpper || !ruleLower || !ruleNumber) {
        err = 'Password is too weak.'
      }
    }
    if (name === 'confirmPassword') {
      if (!value) {
        err = 'Please confirm your password.'
      } else if (value !== password) {
        err = 'Passwords do not match.'
      }
    }
    if (name === 'orgName' && !value) err = 'Organization name is required.'
    if (name === 'phone' && !value) err = 'Phone number is required.'
    if (name === 'address' && !value) err = 'Address is required.'
    if (name === 'city' && !value) err = 'City is required.'
    if (name === 'state' && !value) err = 'State is required.'
    if (name === 'agreeTerms' && !value) err = 'You must agree to the Terms of Service.'

    setErrors((prev) => ({ ...prev, [name]: err }))
    return !err
  }

  const handleBlur = (field: string, value: any) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    validateField(field, value)
  }

  // Validate current step
  const validateStep = (currentStep: number) => {
    let isValid = true
    if (currentStep === 1) {
      const f1 = validateField('firstName', firstName)
      const f2 = validateField('lastName', lastName)
      const f3 = validateField('email', email)
      const f4 = validateField('password', password)
      const f5 = validateField('confirmPassword', confirmPassword)
      isValid = f1 && f2 && f3 && f4 && f5
      setTouched({ firstName: true, lastName: true, email: true, password: true, confirmPassword: true })
    } else if (currentStep === 2) {
      const f1 = validateField('orgName', orgName)
      const f2 = validateField('phone', phone)
      const f3 = validateField('address', address)
      const f4 = validateField('city', city)
      const f5 = validateField('state', state)
      isValid = f1 && f2 && f3 && f4 && f5
      setTouched((prev) => ({ ...prev, orgName: true, phone: true, address: true, city: true, state: true }))
    }
    return isValid
  }

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => (prev + 1) as any)
    }
  }

  const handlePrevStep = () => {
    setStep((prev) => (prev - 1) as any)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agreeTerms) {
      setErrors((prev) => ({ ...prev, agreeTerms: 'You must agree to the Terms of Service.' }))
      return
    }

    setLoading(true)
    setErrorMessage('')

    try {
      const payload = {
        admin: {
          firstName,
          lastName,
          email,
          password: password, // Sending password matching the backend's validation requirement
        },
        organization: {
          name: orgName,
          type: orgType,
          phone,
          address,
          city,
          state,
          licenseNumber: licenseNumber || undefined,
        },
      }

      const result = await api.registerOrganization(payload)
      if (result.success) {
        // Successful mock or real registration
        navigate('/registration-pending')
      } else {
        setErrorMessage(result.message || 'Registration failed. Please try again.')
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during organization registration.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full text-left space-y-4">
      {/* Progress Indicators */}
      <div className="w-full flex items-center justify-between pb-2 border-b border-clinicalBorder/60 select-none">
        <span className="text-[10px] font-bold text-mutedTeal uppercase tracking-widest">
          Step {step} of 3
        </span>
        <div className="flex gap-1.5">
          <div className={`w-6 h-1.5 rounded-full transition-colors ${step >= 1 ? 'bg-primaryNavy' : 'bg-clinicalBorder'}`} />
          <div className={`w-6 h-1.5 rounded-full transition-colors ${step >= 2 ? 'bg-primaryNavy' : 'bg-clinicalBorder'}`} />
          <div className={`w-6 h-1.5 rounded-full transition-colors ${step >= 3 ? 'bg-primaryNavy' : 'bg-clinicalBorder'}`} />
        </div>
      </div>

      {errorMessage && (
        <div className="bg-critical/10 border border-critical/30 text-critical text-[12px] p-3 rounded flex items-center gap-2">
          <span className="font-bold">Error:</span> {errorMessage}
        </div>
      )}

      {/* STEP 1: Admin Details */}
      {step === 1 && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          <h3 className="text-[14px] font-bold text-primaryNavy border-b border-clinicalBorder/40 pb-1">
            Clinical Administrator Details
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {/* First Name */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="first-name" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                First Name
              </label>
              <input
                type="text"
                id="first-name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value)
                  if (touched.firstName) validateField('firstName', e.target.value)
                }}
                onBlur={() => handleBlur('firstName', firstName)}
                placeholder="Sarah"
                className={`w-full h-10 px-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.firstName && errors.firstName ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
              {touched.firstName && errors.firstName && (
                <span className="text-[10px] text-critical font-medium">{errors.firstName}</span>
              )}
            </div>

            {/* Last Name */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="last-name" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                Last Name
              </label>
              <input
                type="text"
                id="last-name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value)
                  if (touched.lastName) validateField('lastName', e.target.value)
                }}
                onBlur={() => handleBlur('lastName', lastName)}
                placeholder="Jenkins"
                className={`w-full h-10 px-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.lastName && errors.lastName ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
              {touched.lastName && errors.lastName && (
                <span className="text-[10px] text-critical font-medium">{errors.lastName}</span>
              )}
            </div>
          </div>

          {/* Email Address */}
          <div className="flex flex-col space-y-1">
            <label htmlFor="email" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (touched.email) validateField('email', e.target.value)
                }}
                onBlur={() => handleBlur('email', email)}
                placeholder="admin@hospital.com"
                className={`w-full h-10 pl-9 pr-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.email && errors.email ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
            </div>
            {touched.email && errors.email && (
              <span className="text-[10px] text-critical font-medium">{errors.email}</span>
            )}
          </div>

          {/* Password */}
          <div>
            <PasswordField
              id="admin-password"
              label="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (touched.password) validateField('password', e.target.value)
              }}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => {
                setPasswordFocused(false)
                handleBlur('password', password)
              }}
              error={touched.password ? errors.password : undefined}
              placeholder="Create secure administrator password"
            />
            {/* Strength checklist */}
            {(passwordFocused || password.length > 0) && (
              <div className="mt-2 p-2.5 bg-lightClinicalBlue/45 border border-clinicalBorder rounded space-y-1 text-[10.5px] animate-in slide-in-from-top-1 duration-150">
                <span className="font-bold text-primaryNavy uppercase tracking-wide block mb-1 text-[9px]">Password Strength</span>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${ruleLength ? 'bg-success' : 'bg-secondaryText/40'}`} />
                  <span className={ruleLength ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>At least 8 characters</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${ruleUpper ? 'bg-success' : 'bg-secondaryText/40'}`} />
                  <span className={ruleUpper ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>At least one uppercase letter</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${ruleLower ? 'bg-success' : 'bg-secondaryText/40'}`} />
                  <span className={ruleLower ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>At least one lowercase letter</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${ruleNumber ? 'bg-success' : 'bg-secondaryText/40'}`} />
                  <span className={ruleNumber ? 'text-success/90 font-semibold' : 'text-secondaryText/70'}>At least one number</span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <PasswordField
            id="admin-confirm-password"
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (touched.confirmPassword) validateField('confirmPassword', e.target.value)
            }}
            onBlur={() => handleBlur('confirmPassword', confirmPassword)}
            error={touched.confirmPassword ? errors.confirmPassword : undefined}
            placeholder="Re-enter password to verify"
          />
        </div>
      )}

      {/* STEP 2: Organization Details */}
      {step === 2 && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          <h3 className="text-[14px] font-bold text-primaryNavy border-b border-clinicalBorder/40 pb-1">
            Organization Profile Details
          </h3>

          {/* Org Name */}
          <div className="flex flex-col space-y-1">
            <label htmlFor="org-name" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
              Organization Name
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                <Building2 className="w-4 h-4" />
              </span>
              <input
                type="text"
                id="org-name"
                value={orgName}
                onChange={(e) => {
                  setOrgName(e.target.value)
                  if (touched.orgName) validateField('orgName', e.target.value)
                }}
                onBlur={() => handleBlur('orgName', orgName)}
                placeholder="Mayo Clinic or Metro Eye Center"
                className={`w-full h-10 pl-9 pr-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.orgName && errors.orgName ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
            </div>
            {touched.orgName && errors.orgName && (
              <span className="text-[10px] text-critical font-medium">{errors.orgName}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Org Type */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="org-type" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                Organization Type
              </label>
              <select
                id="org-type"
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as any)}
                className="w-full h-10 px-3 border border-clinicalBorder rounded bg-white text-[13px] text-mainText focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all"
              >
                <option value="HOSPITAL">Hospital</option>
                <option value="CLINIC">Clinic</option>
              </select>
            </div>

            {/* Phone */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="phone" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  id="phone"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    if (touched.phone) validateField('phone', e.target.value)
                  }}
                  onBlur={() => handleBlur('phone', phone)}
                  placeholder="+1 (555) 019-2834"
                  className={`w-full h-10 pl-9 pr-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                    touched.phone && errors.phone ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                  }`}
                />
              </div>
              {touched.phone && errors.phone && (
                <span className="text-[10px] text-critical font-medium">{errors.phone}</span>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="flex flex-col space-y-1">
            <label htmlFor="address" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
              Address
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                <MapPin className="w-4 h-4" />
              </span>
              <input
                type="text"
                id="address"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value)
                  if (touched.address) validateField('address', e.target.value)
                }}
                onBlur={() => handleBlur('address', address)}
                placeholder="100 Medical Plaza Dr, Suite 400"
                className={`w-full h-10 pl-9 pr-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.address && errors.address ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
            </div>
            {touched.address && errors.address && (
              <span className="text-[10px] text-critical font-medium">{errors.address}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* City */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="city" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                City
              </label>
              <input
                type="text"
                id="city"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value)
                  if (touched.city) validateField('city', e.target.value)
                }}
                onBlur={() => handleBlur('city', city)}
                placeholder="Rochester"
                className={`w-full h-10 px-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.city && errors.city ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
              {touched.city && errors.city && (
                <span className="text-[10px] text-critical font-medium">{errors.city}</span>
              )}
            </div>

            {/* State */}
            <div className="flex flex-col space-y-1">
              <label htmlFor="state" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide">
                State / Province
              </label>
              <input
                type="text"
                id="state"
                value={state}
                onChange={(e) => {
                  setState(e.target.value)
                  if (touched.state) validateField('state', e.target.value)
                }}
                onBlur={() => handleBlur('state', state)}
                placeholder="NY"
                className={`w-full h-10 px-3 border rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all ${
                  touched.state && errors.state ? 'border-critical bg-critical/5' : 'border-clinicalBorder'
                }`}
              />
              {touched.state && errors.state && (
                <span className="text-[10px] text-critical font-medium">{errors.state}</span>
              )}
            </div>
          </div>

          {/* Registration/License Number (Optional) */}
          <div className="flex flex-col space-y-1">
            <label htmlFor="license" className="text-[10.5px] font-bold text-primaryNavy uppercase tracking-wide flex justify-between">
              <span>Registration / License Number</span>
              <span className="text-[9px] text-secondaryText/60 lowercase italic">optional</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondaryText/60">
                <Award className="w-4 h-4" />
              </span>
              <input
                type="text"
                id="license"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="LIC-8942-A"
                className="w-full h-10 pl-9 pr-3 border border-clinicalBorder rounded bg-white text-[13px] text-mainText placeholder-secondaryText/45 focus:outline-none focus:border-mutedTeal focus:ring-1 focus:ring-mutedTeal transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Review & Submit */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-150">
          <h3 className="text-[14px] font-bold text-primaryNavy border-b border-clinicalBorder/40 pb-1 flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-mutedTeal" />
            Review Registration Profile
          </h3>

          <div className="space-y-3">
            {/* Admin Review Summary */}
            <div className="bg-[#FAFBFB] border border-clinicalBorder/60 rounded-lg p-3 space-y-1.5">
              <span className="text-[9.5px] font-bold text-secondaryText uppercase tracking-wide">Administrator Account</span>
              <div className="text-[12.5px] text-mainText">
                <p className="font-semibold">{firstName} {lastName}</p>
                <p className="text-[11.5px] text-secondaryText">{email}</p>
              </div>
            </div>

            {/* Organization Review Summary */}
            <div className="bg-[#FAFBFB] border border-clinicalBorder/60 rounded-lg p-3 space-y-1.5">
              <span className="text-[9.5px] font-bold text-secondaryText uppercase tracking-wide">Organization Workspace</span>
              <div className="text-[12.5px] text-mainText space-y-1">
                <p className="font-semibold">{orgName} <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-paleBlue text-primaryNavy uppercase font-bold">{orgType.toLowerCase()}</span></p>
                <p className="text-[11.5px] text-secondaryText">{address}, {city}, {state}</p>
                <p className="text-[11.5px] text-secondaryText">Phone: {phone}</p>
                {licenseNumber && <p className="text-[11.5px] text-secondaryText">License: {licenseNumber}</p>}
              </div>
            </div>
          </div>

          {/* Terms checkbox */}
          <div className="flex flex-col space-y-1 pt-2">
            <label className="flex items-start gap-2 text-[12px] text-secondaryText font-semibold select-none cursor-pointer leading-normal">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => {
                  setAgreeTerms(e.target.checked)
                  if (touched.agreeTerms) validateField('agreeTerms', e.target.checked)
                }}
                className="w-4 h-4 border border-clinicalBorder rounded text-mutedTeal focus:ring-mutedTeal accent-mutedTeal shrink-0 mt-0.5"
              />
              <span>
                I verify that I am an authorized representative of this organization and agree to the{' '}
                <a href="#" className="text-medicalBlue hover:underline font-bold">Terms of Service</a> and{' '}
                <a href="#" className="text-medicalBlue hover:underline font-bold">Privacy Policy</a>.
              </span>
            </label>
            {errors.agreeTerms && (
              <span className="text-[10px] text-critical font-medium pl-0.5">{errors.agreeTerms}</span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-mutedTeal hover:bg-primaryNavy text-white font-bold rounded shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-[13px]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                <span>Registering Workspace...</span>
              </>
            ) : (
              <span>Submit Registration</span>
            )}
          </button>
        </form>
      )}

      {/* Action Buttons Row */}
      <div className="flex items-center gap-3 pt-4 border-t border-clinicalBorder/40">
        {step === 1 ? (
          <button
            type="button"
            onClick={onBack}
            className="flex-1 h-10 border border-clinicalBorder hover:bg-lightClinicalBlue text-secondaryText hover:text-primaryNavy rounded text-[13px] font-bold transition-all flex items-center justify-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handlePrevStep}
            className="flex-1 h-10 border border-clinicalBorder hover:bg-lightClinicalBlue text-secondaryText hover:text-primaryNavy rounded text-[13px] font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
        )}

        {step < 3 && (
          <button
            type="button"
            onClick={handleNextStep}
            className="flex-1 h-10 bg-primaryNavy hover:bg-deepNavy text-white rounded text-[13px] font-bold transition-all flex items-center justify-center gap-1.5"
          >
            Continue
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}
