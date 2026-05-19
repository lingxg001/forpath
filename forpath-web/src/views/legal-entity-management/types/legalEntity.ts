// 法律实体类型定义

export interface LegalEntity {
  id?: number
  entityName: string
  entityType: string
  unifiedCode: string
  legalRepresentative: string
  registeredAddress: string
  businessAddress?: string
  contactPhone?: string
  email?: string
  medicalSubjects?: string
  medicalLicenseNo?: string
  licenseExpiryDate?: string
  labAffiliation?: string
  labIndependence?: string
  remarks?: string
  status?: string
  createTime?: string
}

export interface SearchForm {
  keyword: string
  entityType: string
  status: string
}

export type EntityType = 'MEDICAL_INSTITUTION' | 'THIRD_PARTY_LAB' | 'INDEPENDENT_LEGAL' | 'BRANCH'
export type LabAffiliation = 'INDEPENDENT' | 'HOSPITAL_DEPARTMENT' | 'THIRD_PARTY'
export type LabIndependence = 'FULLY_INDEPENDENT' | 'PARTIALLY_INDEPENDENT' | 'NON_INDEPENDENT'
export type EntityStatus = 'ACTIVE' | 'INACTIVE'
