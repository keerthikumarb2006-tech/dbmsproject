/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Hospital {
  id: string;
  name: string;
  location: string;
  rating: number; // e.g., 4.8
  reviewCount: number;
  phone: string;
  established: number;
}

export interface Treatment {
  id: string;
  name: string;
  baseCost: number; // Base price in dollars
  category: string; // e.g., "Cardiology", "Orthopedics"
}

export interface InsuranceProvider {
  id: string;
  name: string;
  logoColor: string; // Tailwind color class for mock branding
  supportPhone: string;
  website: string;
}

// Intersection 1: hospitalTreatments (Hospital_ID -> Treatment_ID)
// Defines which hospitals offer which treatments & specific hospital cost adjustments
export interface HospitalTreatment {
  hospitalId: string;
  treatmentId: string;
  priceModifier: number; // multiplier for hospital-specific pricing (e.g. 0.95 or 1.2)
  waitingDays: number; // simulated waiting list time in days
}

// Intersection 2: insuranceTreatments (Provider_ID -> Treatment_ID)
// Defines coverage details: whether a provider covers a treatment & the co-pay percentage
export interface InsuranceTreatment {
  providerId: string;
  treatmentId: string;
  coveragePercentage: number; // e.g., 0.8 for 80% coverage (patient pays 20% co-insurance)
  needsPreAuth: boolean; // whether pre-authorization is required
}

// Intersection 3: hospitalInsurance (Hospital_ID -> Provider_ID)
// Defines which hospitals accept which insurance plans
export interface HospitalInsurance {
  hospitalId: string;
  providerId: string;
  networkTier: 'In-Network' | 'Preferred' | 'Out-of-Network';
}

// Combined Result Interface for the UI
export interface SearchResult {
  hospital: Hospital;
  treatment: Treatment;
  insurance: InsuranceProvider;
  hospitalTreatment: HospitalTreatment;
  hospitalInsurance: HospitalInsurance;
  insuranceTreatment: InsuranceTreatment | undefined; // may not be covered if not in insuranceTreatments
  finalCost: number;
  copayAmount: number;
  coveredAmount: number;
  hasTreatmentCoverage: boolean;
  isPerfectMatch: boolean; // hospital has treatment + hospital accepts insurance
}
