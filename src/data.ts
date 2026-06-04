/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Hospital, Treatment, InsuranceProvider, HospitalTreatment, InsuranceTreatment, HospitalInsurance } from './types';

// 1. hospitals table (Indian Context)
export const hospitals: Hospital[] = [
  {
    id: 'HOSP_001',
    name: 'Apollo Hospitals',
    location: 'Greams Road, Chennai, Tamil Nadu',
    rating: 4.8,
    reviewCount: 1420,
    phone: '+91 44-2829-0200',
    established: 1983
  },
  {
    id: 'HOSP_002',
    name: 'Fortis Memorial Research Institute (FMRI)',
    location: 'Sector 44, Gurugram, National Capital Region',
    rating: 4.6,
    reviewCount: 2310,
    phone: '+91 124-716-2200',
    established: 2001
  },
  {
    id: 'HOSP_003',
    name: 'Max Super Speciality Hospital',
    location: 'Saket, New Delhi, Delhi',
    rating: 4.5,
    reviewCount: 1890,
    phone: '+91 11-2651-5050',
    established: 2006
  },
  {
    id: 'HOSP_004',
    name: 'Manipal Hospital',
    location: 'HAL Airport Road, Bengaluru, Karnataka',
    rating: 4.7,
    reviewCount: 3228,
    phone: '+91 80-2502-4444',
    established: 1991
  },
  {
    id: 'HOSP_005',
    name: 'Kokilaben Dhirubhai Ambani Hospital',
    location: 'Andheri West, Mumbai, Maharashtra',
    rating: 4.7,
    reviewCount: 2412,
    phone: '+91 22-4269-6969',
    established: 2008
  }
];

// 2. treatments table (Indian Pricing in ₹)
export const treatments: Treatment[] = [
  {
    id: 'TREAT_001',
    name: 'MRI Scan (Brain/Spinal with Contrast)',
    baseCost: 8500,
    category: 'Radiology & Imaging'
  },
  {
    id: 'TREAT_002',
    name: 'Arthroscopic Knee Meniscus Surgery',
    baseCost: 145000,
    category: 'Orthopedics'
  },
  {
    id: 'TREAT_003',
    name: 'Laparoscopic Appendectomy (Appendix Removal)',
    baseCost: 95000,
    category: 'General Surgery'
  },
  {
    id: 'TREAT_004',
    name: 'Cataract Extraction with Premium IOL Implant',
    baseCost: 42000,
    category: 'Ophthalmology'
  },
  {
    id: 'TREAT_005',
    name: 'Cardiac Angioplasty (Single Drug-Eluting Stent)',
    baseCost: 220000,
    category: 'Cardiology'
  },
  {
    id: 'TREAT_006',
    name: 'Comprehensive Metabolic Health Checkup & CBC',
    baseCost: 3500,
    category: 'Diagnostic & Preventive'
  }
];

// 3. insuranceProviders table (Indian Health Insurance)
export const insuranceProviders: InsuranceProvider[] = [
  {
    id: 'INS_001',
    name: 'Star Health Optima Plan',
    logoColor: 'emerald',
    supportPhone: '1800-425-2255',
    website: 'https://www.starhealth.in'
  },
  {
    id: 'INS_002',
    name: 'HDFC ERGO Optima Secure',
    logoColor: 'blue',
    supportPhone: '1800-266-0340',
    website: 'https://www.hdfcergo.com'
  },
  {
    id: 'INS_003',
    name: 'Niva Bupa ReAssure 2.0',
    logoColor: 'sky',
    supportPhone: '1860-500-8888',
    website: 'https://www.nivabupa.com'
  },
  {
    id: 'INS_004',
    name: 'Care Health Advantage Policy',
    logoColor: 'indigo',
    supportPhone: '1800-102-4488',
    website: 'https://www.careinsurance.com'
  }
];

// 4. hospitalTreatments table [Intersection 1]
// Maps Hospital_ID to Treatment_ID
export const hospitalTreatments: HospitalTreatment[] = [
  // Apollo Hospitals (HOSP_001) offers MRI, Appendix, Cataract, Cardiac, Labs
  { hospitalId: 'HOSP_001', treatmentId: 'TREAT_001', priceModifier: 1.05, waitingDays: 3 },
  { hospitalId: 'HOSP_001', treatmentId: 'TREAT_003', priceModifier: 1.10, waitingDays: 0 }, // Urgent appendectomy
  { hospitalId: 'HOSP_001', treatmentId: 'TREAT_004', priceModifier: 0.95, waitingDays: 8 },
  { hospitalId: 'HOSP_001', treatmentId: 'TREAT_005', priceModifier: 1.00, waitingDays: 5 },
  { hospitalId: 'HOSP_001', treatmentId: 'TREAT_006', priceModifier: 1.00, waitingDays: 1 },

  // Fortis Gurugram (HOSP_002) offers MRI, Knee, Appendix, Labs
  { hospitalId: 'HOSP_002', treatmentId: 'TREAT_001', priceModifier: 0.95, waitingDays: 6 },
  { hospitalId: 'HOSP_002', treatmentId: 'TREAT_002', priceModifier: 1.00, waitingDays: 14 },
  { hospitalId: 'HOSP_002', treatmentId: 'TREAT_003', priceModifier: 0.90, waitingDays: 0 },
  { hospitalId: 'HOSP_002', treatmentId: 'TREAT_006', priceModifier: 0.85, waitingDays: 1 },

  // Max New Delhi (HOSP_003) offers MRI, Cataract, Labs (Competitive Pricing)
  { hospitalId: 'HOSP_003', treatmentId: 'TREAT_001', priceModifier: 0.90, waitingDays: 10 },
  { hospitalId: 'HOSP_003', treatmentId: 'TREAT_004', priceModifier: 0.85, waitingDays: 12 },
  { hospitalId: 'HOSP_003', treatmentId: 'TREAT_006', priceModifier: 0.90, waitingDays: 2 },

  // Manipal Hospital Bengaluru (HOSP_004) offers Knee, Appendix, Cataract, Cardiac
  { hospitalId: 'HOSP_004', treatmentId: 'TREAT_002', priceModifier: 1.15, waitingDays: 4 },
  { hospitalId: 'HOSP_004', treatmentId: 'TREAT_003', priceModifier: 1.05, waitingDays: 0 },
  { hospitalId: 'HOSP_004', treatmentId: 'TREAT_004', priceModifier: 1.10, waitingDays: 3 },
  { hospitalId: 'HOSP_004', treatmentId: 'TREAT_005', priceModifier: 1.10, waitingDays: 2 },

  // Kokilaben Mumbai (HOSP_005) offers MRI, Appendix, Labs
  { hospitalId: 'HOSP_005', treatmentId: 'TREAT_001', priceModifier: 1.10, waitingDays: 4 },
  { hospitalId: 'HOSP_005', treatmentId: 'TREAT_003', priceModifier: 1.15, waitingDays: 0 },
  { hospitalId: 'HOSP_005', treatmentId: 'TREAT_006', priceModifier: 1.05, waitingDays: 1 }
];

// 5. insuranceTreatments table [Intersection 2]
// Maps Provider_ID to Treatment_ID
export const insuranceTreatments: InsuranceTreatment[] = [
  // Star Health (INS_001) covers MRI, Knee, Cataract, Cardiac, Labs (High 90% coverage)
  { providerId: 'INS_001', treatmentId: 'TREAT_001', coveragePercentage: 0.90, needsPreAuth: false },
  { providerId: 'INS_001', treatmentId: 'TREAT_002', coveragePercentage: 0.85, needsPreAuth: true },
  { providerId: 'INS_001', treatmentId: 'TREAT_004', coveragePercentage: 0.90, needsPreAuth: false },
  { providerId: 'INS_001', treatmentId: 'TREAT_005', coveragePercentage: 0.90, needsPreAuth: true },
  { providerId: 'INS_001', treatmentId: 'TREAT_006', coveragePercentage: 1.00, needsPreAuth: false },

  // HDFC ERGO Optima Secure (INS_002) covers MRI, Appendix, Cataract, Labs (Double Cover setup: 80% default baseline)
  { providerId: 'INS_002', treatmentId: 'TREAT_001', coveragePercentage: 0.80, needsPreAuth: true },
  { providerId: 'INS_002', treatmentId: 'TREAT_003', coveragePercentage: 0.85, needsPreAuth: false },
  { providerId: 'INS_002', treatmentId: 'TREAT_004', coveragePercentage: 0.80, needsPreAuth: true },
  { providerId: 'INS_002', treatmentId: 'TREAT_006', coveragePercentage: 0.90, needsPreAuth: false },

  // Niva Bupa ReAssure 2.0 (INS_003) covers ALL treatments (85% coverage)
  { providerId: 'INS_003', treatmentId: 'TREAT_001', coveragePercentage: 0.85, needsPreAuth: false },
  { providerId: 'INS_003', treatmentId: 'TREAT_002', coveragePercentage: 0.80, needsPreAuth: true },
  { providerId: 'INS_003', treatmentId: 'TREAT_003', coveragePercentage: 0.85, needsPreAuth: false },
  { providerId: 'INS_003', treatmentId: 'TREAT_004', coveragePercentage: 0.85, needsPreAuth: false },
  { providerId: 'INS_003', treatmentId: 'TREAT_005', coveragePercentage: 0.85, needsPreAuth: true },
  { providerId: 'INS_003', treatmentId: 'TREAT_006', coveragePercentage: 0.95, needsPreAuth: false },

  // Care Health (INS_004) covers Knee, Appendix, Labs (75% coverage)
  { providerId: 'INS_004', treatmentId: 'TREAT_002', coveragePercentage: 0.75, needsPreAuth: true },
  { providerId: 'INS_004', treatmentId: 'TREAT_003', coveragePercentage: 0.75, needsPreAuth: false },
  { providerId: 'INS_004', treatmentId: 'TREAT_006', coveragePercentage: 0.85, needsPreAuth: false }
];

// 6. hospitalInsurance table [Intersection 3]
// Maps Hospital_ID to Provider_ID
export const hospitalInsurance: HospitalInsurance[] = [
  // Apollo (HOSP_001) accepts Star (INS_001), HDFC (INS_002), Niva Bupa (INS_003)
  { hospitalId: 'HOSP_001', providerId: 'INS_001', networkTier: 'Preferred' },
  { hospitalId: 'HOSP_001', providerId: 'INS_002', networkTier: 'In-Network' },
  { hospitalId: 'HOSP_001', providerId: 'INS_003', networkTier: 'Preferred' },

  // Fortis FMRI (HOSP_002) accepts HDFC (INS_002), Niva Bupa (INS_003), Care (INS_004)
  { hospitalId: 'HOSP_002', providerId: 'INS_002', networkTier: 'In-Network' },
  { hospitalId: 'HOSP_002', providerId: 'INS_003', networkTier: 'In-Network' },
  { hospitalId: 'HOSP_002', providerId: 'INS_004', networkTier: 'In-Network' },

  // Max Saket (HOSP_003) accepts Niva Bupa (INS_003), Care (INS_004)
  { hospitalId: 'HOSP_003', providerId: 'INS_003', networkTier: 'In-Network' },
  { hospitalId: 'HOSP_003', providerId: 'INS_004', networkTier: 'Preferred' },

  // Manipal Bengaluru (HOSP_004) accepts Star (INS_001), Niva Bupa (INS_003)
  { hospitalId: 'HOSP_004', providerId: 'INS_001', networkTier: 'Preferred' },
  { hospitalId: 'HOSP_004', providerId: 'INS_003', networkTier: 'Preferred' },

  // Kokilaben Mumbai (HOSP_005) accepts HDFC (INS_002), Niva Bupa (INS_003)
  { hospitalId: 'HOSP_005', providerId: 'INS_002', networkTier: 'Preferred' },
  { hospitalId: 'HOSP_005', providerId: 'INS_003', networkTier: 'In-Network' }
];

// Explanation string of the 5NF model to display in our visual schema UI tab!
export const databaseSchemaExplanation = {
  theory: "Fifth Normal Form (5NF), also called Project-Join Normal Form (PJNF), ensures that the database is completely free of redundant data and multi-valued dependencies. A relation is in 5NF if and only if every join dependency in it is implied by its candidate keys.",
  scenario: "In traditional design, trying to track 'Hospital, Treatment, and Insurance Providers' in a single lookup table leads to 'Join Anomalies': e.g., if Hospital H accepts Insurance I, and Hospital H can perform Treatment T, can a patient with Insurance I get Treatment T at Hospital H? Not necessarily! Insurance plans decide coverage independently per treatment.",
  decomposition: "We decompose this into three distinct binary mappings:",
  m1: "1. hospitalTreatments: (Which hospitals actually perform which treatments, and their regional waiting list / specialized costs)",
  m2: "2. insuranceTreatments: (Which treatment categories are covered by insurance providers, and their corresponding copay rates)",
  m3: "3. hospitalInsurance: (Which hospitals are 'in-network' or contractual partners with which insurance providers)",
  joinFormula: "To find ideal options, we query the intersection of hospitalTreatments and hospitalInsurance, joined based on matching Hospital_ID, verifying against insuranceTreatments to see if the selected treatment is also covered!"
};
